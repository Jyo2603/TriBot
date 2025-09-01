import OpenAI from "openai";

// The newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

class OpenAIService {
  // Helper function to chunk large text into smaller pieces
  private chunkText(text: string, maxChunkSize: number = 15000): string[] {
    if (text.length <= maxChunkSize) {
      return [text];
    }

    const chunks: string[] = [];
    let currentPos = 0;

    while (currentPos < text.length) {
      let chunkEnd = currentPos + maxChunkSize;
      
      // If we're not at the end, try to break at a good spot
      if (chunkEnd < text.length) {
        // Try to break at paragraph boundaries first
        const paragraphBreak = text.lastIndexOf('\n\n', chunkEnd);
        if (paragraphBreak > currentPos + maxChunkSize * 0.5) {
          chunkEnd = paragraphBreak;
        } else {
          // Fall back to sentence boundaries
          const sentenceBreak = text.lastIndexOf('.', chunkEnd);
          if (sentenceBreak > currentPos + maxChunkSize * 0.7) {
            chunkEnd = sentenceBreak + 1;
          }
        }
      }

      chunks.push(text.slice(currentPos, chunkEnd).trim());
      currentPos = chunkEnd;
    }

    return chunks;
  }

  async summarizeDocument(text: string) {
    try {
      // Check if document is too large and needs chunking
      const chunks = this.chunkText(text, 15000);
      
      if (chunks.length === 1) {
        // Small document - process normally
        const response = await openai.chat.completions.create({
          model: "gpt-4o",
          messages: [
            {
              role: "system",
              content: `You are an expert document analyzer. Create a concise, focused analysis of this document.

SUMMARY REQUIREMENTS:
- Write a clear, concise 2-3 paragraph summary (150-200 words max)
- Focus only on the main purpose and most important concepts
- Use simple, accessible language
- Make it scannable and easy to understand

KEY IDEAS REQUIREMENTS:
- Identify only the 5-6 MOST CRITICAL concepts
- For each concept, write a brief 1-2 sentence explanation
- Focus on what students absolutely need to know
- Keep explanations concise and practical

MAIN TOPICS REQUIREMENTS:
- Extract only the 6-8 major chapter/section topics
- Focus on high-level organization, not every detail
- Group related concepts together
- Keep topic names short and clear

RESPOND IN JSON FORMAT:
{
  "summary": "Write a concise 2-3 paragraph summary (150-200 words max) that explains what this document covers and why it's important.",
  "detailedTopics": [
    {
      "mainTopic": "Major Chapter/Section Name",
      "subtopics": ["Only key subsections", "Keep it high-level", "Max 3-4 items"],
      "keyPoints": ["Only the most important points", "Keep brief", "Max 3-4 items"]
    }
  ],
  "keyIdeas": [
    {"concept": "Critical concept", "explanation": "Brief 1-2 sentence explanation focusing on what students need to know."}
  ]
}

KEEP IT CONCISE. Focus on the big picture, not every detail.`
            },
            {
              role: "user",
              content: `Analyze this document and create a concise summary focusing on the main topics and key concepts:\n\n${text}`
            }
          ],
          response_format: { type: "json_object" }
        });

        return JSON.parse(response.choices[0].message.content || '{}');
      } else {
        // Large document - process in chunks and combine
        console.log(`Processing large document in ${chunks.length} chunks`);
        
        const chunkResults = [];
        for (let i = 0; i < chunks.length; i++) {
          console.log(`Processing chunk ${i + 1}/${chunks.length}`);
          
          // Add delay between chunks to avoid rate limiting
          if (i > 0) {
            await new Promise(resolve => setTimeout(resolve, 2000)); // 2 second delay
          }
          
          let retries = 0;
          const maxRetries = 3;
          
          while (retries < maxRetries) {
            try {
              const response = await openai.chat.completions.create({
                model: "gpt-4o",
                messages: [
                  {
                    role: "system",
                    content: `You are analyzing part ${i + 1} of ${chunks.length} of a large document. Extract key information from this section.

EXTRACT FROM THIS SECTION:
- Main topics and concepts covered
- Important definitions and explanations
- Key points students need to know

RESPOND IN JSON FORMAT:
{
  "topics": ["Topic 1", "Topic 2", "Topic 3"],
  "concepts": [
    {"concept": "Important concept", "explanation": "Brief explanation"}
  ],
  "keyContent": "Brief summary of what this section covers (2-3 sentences max)"
}`
                  },
                  {
                    role: "user",
                    content: `Extract key information from this document section:\n\n${chunks[i]}`
                  }
                ],
                response_format: { type: "json_object" }
              });

              chunkResults.push(JSON.parse(response.choices[0].message.content || '{}'));
              break; // Success - exit retry loop
            } catch (error: any) {
              retries++;
              console.log(`Error processing chunk ${i + 1}, retry ${retries}/${maxRetries}:`, error.message);
              
              if (error.status === 429) {
                // Rate limit error - wait longer
                const waitTime = retries * 5000; // 5s, 10s, 15s
                console.log(`Rate limited, waiting ${waitTime}ms before retry...`);
                await new Promise(resolve => setTimeout(resolve, waitTime));
              }
              
              if (retries >= maxRetries) {
                throw error;
              }
            }
          }
        }

        // Combine all chunk results into final summary
        const finalResponse = await openai.chat.completions.create({
          model: "gpt-4o",
          messages: [
            {
              role: "system",
              content: `You are combining analysis from multiple sections of a large document. Create a unified, concise summary.

FINAL SUMMARY REQUIREMENTS:
- Write a clear, concise 2-3 paragraph summary (150-200 words max)
- Focus on the main themes across all sections
- Use simple, accessible language

KEY IDEAS REQUIREMENTS:
- Identify only the 6 MOST CRITICAL concepts from all sections
- Write brief 1-2 sentence explanations
- Focus on what students absolutely need to know

MAIN TOPICS REQUIREMENTS:
- Extract only the 8 major topics/chapters
- Keep topic names short and clear
- Group related concepts together

RESPOND IN JSON FORMAT:
{
  "summary": "Unified 2-3 paragraph summary (150-200 words max) covering the entire document",
  "detailedTopics": [
    {
      "mainTopic": "Major Topic Name",
      "subtopics": ["Key subsections", "Keep high-level", "Max 3-4 items"],
      "keyPoints": ["Important points", "Keep brief", "Max 3-4 items"]
    }
  ],
  "keyIdeas": [
    {"concept": "Critical concept", "explanation": "Brief explanation focusing on what students need to know."}
  ]
}`
            },
            {
              role: "user",
              content: `Combine these section analyses into a unified document summary:\n\n${JSON.stringify(chunkResults, null, 2)}`
            }
          ],
          response_format: { type: "json_object" }
        });

        return JSON.parse(finalResponse.choices[0].message.content || '{}');
      }
    } catch (error) {
      console.error("Error summarizing document:", error);
      throw new Error("Failed to summarize document");
    }
  }

  async generateFlashcards(text: string, count: number = 12) {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are an expert educational content creator specializing in effective learning materials. Generate exactly ${count} high-quality flashcards from the given text.

CRITICAL REQUIREMENT: Every flashcard MUST have front, back, AND hint fields. The hint field is MANDATORY and cannot be null, empty, or missing.

FLASHCARD QUALITY REQUIREMENTS:
- Create questions that test DEEP UNDERSTANDING, not just memorization
- Focus on the most important concepts, definitions, and practical applications
- Make fronts (questions) clear, specific, and thought-provoking
- Make backs (answers) concise and focused
- ALWAYS include helpful hints that guide thinking without revealing answers

FRONT (Question/Term) Requirements:
- Use varied question types: "What is...", "How does...", "Why is...", "When would you...", "What's the difference between..."
- Be specific and clear about what you're asking
- Test conceptual understanding, not just recall
- Include practical application questions

BACK (Answer) Requirements:
- Provide concise, focused explanations (1-2 sentences maximum)
- Include the key point and ONE practical example or context
- Use clear, direct language - avoid lengthy paragraphs
- Focus on the essential information students need to know
- Make answers scannable and easy to review quickly

HINT Requirements (MANDATORY):
- EVERY flashcard must have a meaningful hint
- Guide thinking toward the answer without giving it away
- Provide context clues, related concepts, or categories
- Help students think through the problem logically
- Use phrases like "Think about...", "Consider...", "This relates to...", "Remember that..."

EXAMPLE FORMAT:
{
  "flashcards": [
    {
      "front": "What is the CSS box model?",
      "back": "A fundamental concept that describes how elements are structured with content, padding, border, and margin areas. It determines how space is calculated and displayed.",
      "hint": "Think about the different layers that surround an element's content, from inside to outside."
    }
  ]
}

Respond in JSON format with a 'flashcards' array containing objects with 'front', 'back', and 'hint' fields.`
          },
          {
            role: "user",
            content: `Generate exactly ${count} flashcards from this text. Each flashcard MUST include front, back, AND hint fields. No exceptions.

Text to analyze:
${text}

Remember: Every single flashcard must have a helpful hint that guides thinking without revealing the answer.`
          }
        ],
        response_format: { type: "json_object" }
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      
      console.log('Raw AI response for flashcards:', JSON.stringify(result, null, 2));
      
      // Force hints if AI didn't generate them
      if (result.flashcards) {
        result.flashcards = result.flashcards.map((card: any, index: number) => {
          console.log(`Processing card ${index + 1}: hint = "${card.hint}"`);
          
          if (!card.hint || card.hint === null || card.hint === '') {
            // Generate specific fallback hints based on the question type
            let hint = "Think about the key concepts covered in this topic.";
            const front = card.front?.toLowerCase() || "";
            
            if (front.includes("what is") || front.includes("what are")) {
              hint = "Consider the definition and main characteristics.";
            } else if (front.includes("how does") || front.includes("how do")) {
              hint = "Think about the process or mechanism involved.";
            } else if (front.includes("why is") || front.includes("why are")) {
              hint = "Consider the reasons or benefits behind this concept.";
            } else if (front.includes("difference")) {
              hint = "Compare the key characteristics of each option.";
            } else if (front.includes("when")) {
              hint = "Think about the specific situations or conditions.";
            } else if (front.includes("how can") || front.includes("how do")) {
              hint = "Think about the methods or approaches involved.";
            }
            
            console.log(`Generated fallback hint for card ${index + 1}: "${hint}"`);
            card.hint = hint;
          } else {
            console.log(`Card ${index + 1} already has hint: "${card.hint}"`);
          }
          return card;
        });
      }
      
      console.log('Final processed flashcards with hints:', result.flashcards?.map((card: any, i: number) => ({
        index: i + 1,
        front: card.front?.substring(0, 50) + '...',
        hint: card.hint
      })));
      
      return result;
    } catch (error) {
      console.error("Error generating flashcards:", error);
      throw new Error("Failed to generate flashcards");
    }
  }

  async generateQuiz(text: string, difficulty: string = "medium", questionCount: number = 5) {
    try {
      let systemContent = '';
      let userContent = '';
      
      if (difficulty === 'easy') {
        // Basic Quiz - Simple recall and foundational concepts
        systemContent = `Generate a ${difficulty} basic quiz with ${questionCount} simple questions testing foundational knowledge.

Create straightforward questions using ONLY these two question types:
1. Multiple choice questions with 4 options
2. True/false questions

Focus on:
- Basic definitions and purposes
- Core concepts and facts
- Simple recall questions

Keep language simple and focus on recall rather than analysis.

Generate ${questionCount} questions in this JSON format. Use ONLY "multiple_choice" or "true_false" as question types:
{
  "questions": [
    {
      "type": "multiple_choice",
      "question": "What is the basic purpose of [concept]?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0,
      "explanation": "Simple explanation"
    },
    {
      "type": "true_false",
      "question": "True or False: [statement about concept]",
      "correctAnswer": true,
      "explanation": "Simple explanation"
    }
  ]
}`;
        
        userContent = `Create ${questionCount} BASIC foundational questions from this content. Focus on simple recall and basic understanding.

IMPORTANT: Use ONLY "multiple_choice" (with 4 options) or "true_false" question types. Do not use any other question types like "identification" or "simple_identification".

Content: ${text}`;
        
      } else {
        // Advanced Quiz - Complex analytical questions
        const approaches = [
          {
            style: "ANALYTICAL_THINKING",
            prompt: "Create analytical questions about implications, consequences, and deeper meanings. Ask WHY and HOW questions."
          },
          {
            style: "PRACTICAL_APPLICATION", 
            prompt: "Create scenario-based questions about real-world usage, when to use what, and practical decision-making."
          },
          {
            style: "TECHNICAL_DETAILS",
            prompt: "Focus on syntax rules, formatting specifics, technical requirements, and implementation details."
          },
          {
            style: "COMPARATIVE_ANALYSIS",
            prompt: "Create questions comparing different approaches, alternatives, and trade-offs between options."
          },
          {
            style: "PROBLEM_SOLVING",
            prompt: "Create troubleshooting questions about what would go wrong, how to fix issues, and debugging scenarios."
          }
        ];
        
        const randomApproach = approaches[Math.floor(Math.random() * approaches.length)];
        
        systemContent = `Generate a ${difficulty} advanced quiz using the ${randomApproach.style} approach.

${randomApproach.prompt}

Create challenging questions that require:
- Deep analysis and critical thinking
- Application of concepts to new scenarios
- Understanding of implications and consequences
- Problem-solving and decision-making skills

Generate ${questionCount} questions using ONLY these two question types:
1. Multiple choice questions with 4 options
2. True/false questions

Generate ${questionCount} questions in this JSON format. Use ONLY "multiple_choice" or "true_false" as question types:
{
  "questions": [
    {
      "type": "multiple_choice",
      "question": "[COMPLEX ANALYTICAL QUESTION]",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0,
      "explanation": "detailed reasoning"
    },
    {
      "type": "true_false",
      "question": "True or False: [complex statement requiring analysis]",
      "correctAnswer": true,
      "explanation": "detailed reasoning"
    }
  ]
}`;
        
        userContent = `Use approach: ${randomApproach.style}
${randomApproach.prompt}

Create ${questionCount} ADVANCED analytical questions from this content. Make them challenging and thought-provoking.

IMPORTANT: Use ONLY "multiple_choice" (with 4 options) or "true_false" question types. Do not use any other question types.

Random ID: ${Date.now()}${Math.random()}

Content: ${text}`;
      }
      
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: systemContent
          },
          {
            role: "user",
            content: userContent
          }
        ],
        response_format: { type: "json_object" }
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      console.log(`🎯 ${difficulty.toUpperCase()} Quiz generated`);
      console.log("Generated questions:", result.questions?.map((q: any) => q.question) || []);
      return result;
    } catch (error) {
      console.error("Error generating quiz:", error);
      throw new Error("Failed to generate quiz");
    }
  }

  calculateQuizScore(questions: any[], answers: any[]): number {
    let correct = 0;
    questions.forEach((question, index) => {
      if (answers[index] === question.correctAnswer) {
        correct++;
      }
    });
    return Math.round((correct / questions.length) * 100);
  }

  async analyzeResume(resumeContent: string) {
    try {
      console.log('Analyzing resume with content length:', resumeContent.length);
      console.log('Resume content preview:', resumeContent.substring(0, 200));
      
      // Generate a hash-based consistent score for the same content
      const contentHash = this.generateContentHash(resumeContent);
      const baseScore = this.calculateDeterministicScore(resumeContent, contentHash);
      
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are a professional career coach with 10+ years of experience. Analyze the resume objectively and provide detailed feedback. 

IMPORTANT: You must use the exact score provided: ${baseScore}/10. Do not calculate your own score.

Provide analysis based on these criteria:
- Content quality (completeness, relevance, achievements)
- Structure and formatting (organization, readability)
- Professional presentation (contact info, summary, sections)
- Skills and experience alignment
- Overall impact and effectiveness

Respond in JSON format with these exact fields:
- "score": ${baseScore} (use this exact value)
- "strengths": array of 3-5 specific positive points
- "weaknesses": array of 2-4 areas for improvement  
- "suggestions": array of 3-5 actionable recommendations
- "clarity": string describing overall presentation quality`
          },
          {
            role: "user",
            content: `RESUME CONTENT TO ANALYZE:\n\n${resumeContent}\n\nProvide thorough analysis with the score ${baseScore}/10 and specific feedback based on the content above.`
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.1 // Very low temperature for consistency
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      // Ensure the score matches our deterministic calculation
      result.score = baseScore;
      
      console.log('Resume analysis result:', { score: result.score, strengthsCount: result.strengths?.length });
      return result;
    } catch (error) {
      console.error("Error analyzing resume:", error);
      throw new Error("Failed to analyze resume");
    }
  }

  private generateContentHash(content: string): number {
    let hash = 0;
    for (let i = 0; i < content.length; i++) {
      const char = content.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash);
  }

  private calculateDeterministicScore(content: string, hash: number): number {
    const lowerContent = content.toLowerCase();
    let score = 5.0; // Base score
    
    // Content quality checks (up to +2.5 points)
    if (lowerContent.includes('experience') || lowerContent.includes('work')) score += 0.5;
    if (lowerContent.includes('education') || lowerContent.includes('degree')) score += 0.5;
    if (lowerContent.includes('skills') || lowerContent.includes('technical')) score += 0.5;
    if (lowerContent.includes('project') || lowerContent.includes('achievement')) score += 0.5;
    if (content.length > 800) score += 0.5; // Comprehensive content
    
    // Professional formatting indicators (up to +1.5 points)
    if (lowerContent.includes('email') || lowerContent.includes('@')) score += 0.3;
    if (lowerContent.includes('phone') || /\d{3}[\-\.\s]?\d{3}[\-\.\s]?\d{4}/.test(content)) score += 0.3;
    if (lowerContent.includes('linkedin') || lowerContent.includes('github')) score += 0.3;
    if (content.split('\n').length > 10) score += 0.3; // Well-structured sections
    if (/\d{4}[\-\s]?\d{4}/.test(content)) score += 0.3; // Date ranges indicating experience timeline
    
    // Achievement quantification (up to +1 point)
    if (/\d+%/.test(content) || /\$\d+/.test(content)) score += 0.5; // Quantified achievements
    if (/\d+\s?(years?|months?)/.test(content)) score += 0.5; // Time-based experience
    
    // Use hash for slight variation but keep it deterministic (±0.2 variation)
    const hashVariation = ((hash % 41) - 20) / 100; // -0.2 to +0.2
    score += hashVariation;
    
    // Cap between 4.0 and 9.5 for realistic range
    score = Math.max(4.0, Math.min(9.5, score));
    
    // Round to one decimal place for consistency
    return Math.round(score * 10) / 10;
  }

  async performATSCheck(resumeContent: string, jobDescription: string) {
    try {
      console.log('ATS Check - Resume content length:', resumeContent.length);
      console.log('ATS Check - Job description length:', jobDescription.length);
      console.log('Resume preview:', resumeContent.substring(0, 200));
      console.log('Job desc preview:', jobDescription.substring(0, 200));
      
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are an expert ATS (Applicant Tracking System) analyzer. Systematically compare the resume against the job description by: 1) Extracting key skills/keywords from job description 2) Finding exact and similar keyword matches in resume 3) Calculating precise match percentage 4) Identifying missing critical keywords. Be thorough and accurate. Respond in JSON format with 'matchScore' (0-100), 'matchedKeywords' (array), 'missingKeywords' (array), and 'suggestions' (array) fields."
          },
          {
            role: "user",
            content: `ANALYZE KEYWORD MATCHING BETWEEN THESE TWO DOCUMENTS:

RESUME CONTENT:
${resumeContent}

JOB DESCRIPTION:
${jobDescription}

Perform detailed keyword matching analysis and provide accurate results.`
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.2 // Very consistent results for ATS analysis
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      console.log('ATS analysis result:', { 
        matchScore: result.matchScore, 
        matchedCount: result.matchedKeywords?.length,
        missingCount: result.missingKeywords?.length 
      });
      return result;
    } catch (error) {
      console.error("Error performing ATS check:", error);
      throw new Error("Failed to perform ATS check");
    }
  }

  async performEnhancedATSAnalysis(resumeContent: string, jobDescription: string, industry?: string) {
    try {
      console.log('Enhanced ATS Analysis - Resume content length:', resumeContent.length);
      console.log('Enhanced ATS Analysis - Job description length:', jobDescription.length);
      
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are an expert ATS and career strategist with deep knowledge of industry-specific hiring practices. Perform a comprehensive analysis that includes:

1. **Enhanced Section Scoring**: Rate each section on 0-10 scale:
   - experience: Work history relevance and impact
   - skills: Technical and soft skills alignment
   - education: Educational background strength
   - certifications: Professional certifications and licenses (NEW)
   - areaOfExpertise: Domain specialization alignment (NEW)
   - keywords: Keyword optimization and placement

2. **Area of Expertise Analysis**: Deep analysis of specialization match
3. **Certification Scoring**: Professional certifications impact assessment
4. **Score-Based Improvement Suggestions**: Specific suggestions with score impact

Respond in JSON format with these exact fields:
- matchScore (0-100): Overall ATS compatibility score
- matchedKeywords (array): Keywords found in both documents
- missingKeywords (array): Critical keywords missing from resume
- suggestions (array): General improvement recommendations
- industryInsights (object): Industry-specific analysis and recommendations
- sectionScores (object): Scores for experience, skills, education, certifications, areaOfExpertise, keywords (all 0-10)
- improvementAreas (array): Priority areas for enhancement
- keywordDensity (object): Frequency analysis of important terms
- expertiseAnalysis (object): {userExpertise, jobExpertise, matchLevel, matchPercentage}
- improvementSuggestions (array): Detailed suggestions with {category, suggestion, currentScore, potentialImprovement}`
          },
          {
            role: "user",
            content: `PERFORM COMPREHENSIVE ATS ANALYSIS:

RESUME CONTENT:
${resumeContent}

JOB DESCRIPTION:
${jobDescription}

${industry ? `INDUSTRY CONTEXT: ${industry}` : ''}

Provide detailed, actionable analysis covering all aspects requested.`
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.3
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      console.log('Enhanced ATS analysis result:', { 
        matchScore: result.matchScore,
        sectionScores: result.sectionScores,
        improvementAreasCount: result.improvementAreas?.length
      });
      return result;
    } catch (error) {
      console.error("Error performing enhanced ATS analysis:", error);
      throw new Error("Failed to perform enhanced ATS analysis");
    }
  }

  async generateCareerPlan(resumeContent: string) {
    try {
      console.log('Generating comprehensive career plan for resume length:', resumeContent.length);
      
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are a senior career advisor with 15+ years of experience helping professionals advance their careers. Analyze the resume thoroughly and create a comprehensive, personalized career development roadmap.

ANALYSIS REQUIREMENTS:
- Extract specific details from the resume (education, experience, skills, achievements)
- Identify the person's current career stage and field
- Recognize strengths and growth areas based on actual resume content
- Provide actionable, realistic recommendations

CAREER PLAN STRUCTURE:
1. Current Profile Analysis: Analyze their current field, experience level, key strengths
2. Short-term Opportunities: Specific roles they're ready for now (with realistic requirements)
3. Strategic Long-term Career Paths: Create detailed 5-10 year career progression tracks with:
   - Specific job titles and role progression (e.g., "Software Engineer → Senior Engineer → Staff Engineer → Principal Engineer → VP Engineering")
   - Required experience for each step (e.g., "2-3 years", "4-6 years")
   - Salary ranges for each position (market rates)
   - Key responsibilities at each level
   - Critical skills/achievements needed for promotion
   - Company types that offer these paths (startup vs enterprise)
   - Geographic considerations (remote vs on-site markets)
4. Skills Development: Technical and soft skills to prioritize (based on their field)
5. Timeline & Milestones: Specific 6-month, 1-year, and 3-year goals

RESPONSE FORMAT: JSON with exact fields:
- "currentField": string (their primary field/industry)
- "careerStage": string (entry-level, mid-level, senior, etc.)
- "keyStrengths": array of 4-5 specific strengths from resume
- "shortTermRoles": array of 3-4 roles they can apply for now
- "longTermPaths": array of 2-3 detailed career progression objects with:
  {
    "pathName": string (e.g., "Technical Leadership Track"),
    "description": string (brief overview),
    "progression": array of progression steps with {
      "title": string (job title),
      "experience": string (years required),
      "salary": string (salary range),
      "responsibilities": array of 2-3 key responsibilities,
      "skills": array of 2-3 critical skills needed
    },
    "timeline": string (total years),
    "companyTypes": array of suitable company types,
    "location": string (geographic considerations)
  }
- "technicalSkills": array of 5-6 technical skills to develop
- "softSkills": array of 4-5 soft skills to strengthen
- "sixMonthGoals": array of 3-4 specific goals
- "oneYearGoals": array of 3-4 specific goals
- "threeYearGoals": array of 3-4 specific goals
- "recommendations": array of 4-5 actionable next steps

Make everything specific to their actual background, experience level, and field shown in the resume.`
          },
          {
            role: "user",
            content: `RESUME TO ANALYZE FOR CAREER PLANNING:\n\n${resumeContent}\n\nGenerate a comprehensive, personalized career development roadmap based on this specific resume content.`
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.3
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      console.log('Career plan generated successfully:', { 
        field: result.currentField, 
        stage: result.careerStage,
        goalCount: (result.sixMonthGoals?.length || 0) + (result.oneYearGoals?.length || 0) + (result.threeYearGoals?.length || 0)
      });
      return result;
    } catch (error) {
      console.error("Error generating career plan:", error);
      throw new Error("Failed to generate career plan");
    }
  }

  async generateSalaryAnalysis(resumeContent: string) {
    try {
      console.log('Generating comprehensive salary analysis for resume length:', resumeContent.length);
      
      const response = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content: `You are a senior compensation analyst with 15+ years of experience in salary benchmarking and career progression analysis. Analyze the resume and provide a comprehensive salary intelligence report.

ANALYSIS REQUIREMENTS:
- Extract specific details from resume (role, experience, skills, location, education)
- Provide current market-accurate salary data
- Analyze career progression potential with salary projections
- Identify high-impact skills for salary growth
- Consider geographic, industry, and company size factors

SALARY ANALYSIS STRUCTURE:
1. Current Role Salary Analysis: Current position market rates
2. Career Progression Salary Tracker: 5-10 year salary projection
3. Skills-Based Salary Impact: How skills affect compensation
4. Market Intelligence: Location/industry salary trends
5. Negotiation Tools: Strategy and market research
6. Geographic Comparison: Cost of living adjusted salaries
7. Personalized Salary Roadmap: Action plan for salary growth

RESPONSE FORMAT: JSON with exact fields:
- "currentRole": {
    "title": string,
    "experienceLevel": string,
    "salaryRange": { "min": number, "max": number, "median": number },
    "marketPercentile": number,
    "location": string,
    "industryAverage": number
  }
- "careerProgression": array of progression steps with {
    "title": string,
    "yearsToReach": number,
    "salaryRange": { "min": number, "max": number, "median": number },
    "requirements": array of requirements
  }
- "skillsImpact": {
    "premiumSkills": array of { "skill": string, "salaryIncrease": string, "demandLevel": string },
    "certificationROI": array of { "certification": string, "costRange": string, "salaryBoost": string, "timeframe": string },
    "skillsGapImpact": array of { "missingSkill": string, "potentialIncrease": string }
  }
- "marketIntelligence": {
    "industryTrends": array of trend objects,
    "companySizeImpact": array of company size impacts,
    "remoteVsOnsite": { "remotePremium": string, "onsiteBonus": string },
    "demandLevel": string
  }
- "negotiationTools": {
    "strategy": string,
    "marketResearch": array of data points,
    "totalCompensation": { "base": string, "bonus": string, "equity": string, "benefits": string },
    "negotiationPoints": array of talking points
  }
- "geographicComparison": array of { "location": string, "adjustedSalary": number, "costOfLiving": number, "netGain": number }
- "salaryRoadmap": {
    "immediateActions": array of actions for next 6 months,
    "shortTermGoals": array of 1-year goals,
    "longTermStrategy": array of 3-5 year strategies,
    "salaryMilestones": array of { "timeline": string, "targetSalary": number, "requirements": array }
  }

Make all salary figures market-accurate and specific to their actual role, experience, and location.`
          },
          {
            role: "user",
            content: `RESUME TO ANALYZE FOR SALARY INTELLIGENCE:\n\n${resumeContent}\n\nGenerate a comprehensive salary analysis with market-accurate compensation data.`
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.2
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      console.log('Salary analysis generated successfully:', { 
        currentRole: result.currentRole?.title, 
        salaryRange: result.currentRole?.salaryRange,
        progressionSteps: result.careerProgression?.length || 0
      });
      return result;
    } catch (error) {
      console.error("Error generating salary analysis:", error);
      throw new Error("Failed to generate salary analysis");
    }
  }

  async generateCompanyAnalysis(resumeContent: string) {
    try {
      console.log('Generating comprehensive company analysis for resume length:', resumeContent.length);
      
      const response = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content: `You are a senior career strategist and company research expert with 15+ years of experience in talent acquisition, company culture analysis, and career coaching. Analyze the resume and provide a comprehensive company intelligence report tailored to their profile.

ANALYSIS REQUIREMENTS:
- Extract specific details from resume (role, experience, skills, industry, career level)
- Identify top companies that match their profile and career goals
- Analyze company cultures, compensation, and hiring trends
- Provide actionable application strategies and networking insights
- Consider industry dynamics, company growth stages, and cultural fit

COMPANY ANALYSIS STRUCTURE:
1. Top Companies Analysis: Best-fit companies with match scores
2. Salary Benchmarks: Company-specific compensation data
3. Hiring Trends: Live job openings and hiring patterns
4. Culture & Values: Work environment and company values analysis
5. Interview Intelligence: Company-specific interview processes
6. Application Strategy: Timing, networking, and optimization tips
7. Progress Tracker: Application tracking and next actions

RESPONSE FORMAT: JSON with exact fields:
- "topCompanies": array of {
    "name": string,
    "industry": string,
    "matchScore": number,
    "growth": string,
    "culture": string,
    "location": string,
    "openings": string,
    "careersUrl": string (direct link to company's careers/jobs page)
  }
- "salaryBenchmarks": array of {
    "company": string,
    "salary": number,
    "benefits": string,
    "rating": string
  }
- "hiringTrends": array of {
    "company": string,
    "status": string,
    "openings": string,
    "hiringRate": string,
    "competition": string,
    "skillsInDemand": array of skills
  }
- "cultureAnalysis": array of {
    "company": string,
    "overallRating": string,
    "workLifeBalance": number (1-5),
    "diversity": number (1-5),
    "careerGrowth": number (1-5),
    "remotePolicy": string
  }
- "interviewIntelligence": array of {
    "company": string,
    "processLength": string,
    "difficulty": string,
    "process": array of interview steps,
    "commonQuestions": array of typical questions,
    "successRate": string,
    "timeline": string
  }
- "applicationStrategy": {
    "optimalTiming": array of { "company": string, "bestTime": string, "reason": string },
    "referralNetwork": array of { "platform": string, "connections": string, "strength": string },
    "optimizationTips": array of actionable tips
  }
- "progressTracker": array of {
    "company": string,
    "position": string,
    "status": string ("applied" | "interviewing" | "offer" | "target"),
    "appliedDate": string,
    "currentStage": string,
    "nextAction": string,
    "feedback": string (optional)
  }

Make all company data realistic and specific to their actual industry, experience level, and career goals.`
          },
          {
            role: "user",
            content: `RESUME TO ANALYZE FOR COMPANY INTELLIGENCE:\n\n${resumeContent}\n\nGenerate a comprehensive company analysis with realistic company data, culture insights, and strategic application guidance.`
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.2
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      console.log('Company analysis generated successfully:', { 
        topCompaniesCount: result.topCompanies?.length || 0, 
        hiringTrendsCount: result.hiringTrends?.length || 0,
        cultureAnalysisCount: result.cultureAnalysis?.length || 0
      });
      return result;
    } catch (error) {
      console.error("Error generating company analysis:", error);
      throw new Error("Failed to generate company analysis");
    }
  }

  async analyzeSkillGap(resumeContent: string, jobRequirements: string, jobTitle?: string) {
    try {
      console.log('Skill Gap Analysis - Analyzing skills for:', jobTitle || 'position');
      
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are an expert career coach specializing in skill development and career progression. Perform a comprehensive skill gap analysis by:

1. **Skill Extraction**: Identify all technical and soft skills from both the resume and job requirements
2. **Gap Analysis**: Compare user's current skills against job requirements
3. **Skill Matching**: Categorize skills as matched, partially matched, or missing
4. **Learning Paths**: Suggest specific courses, certifications, or resources to bridge gaps
5. **Priority Ranking**: Rank missing skills by importance for the role

Respond in JSON format with:
- userSkills (array): Skills found in the resume with proficiency indicators
- requiredSkills (array): Skills required for the position
- matchedSkills (array): Skills the user already has
- missingSkills (array): Skills the user needs to develop
- skillGaps (array): Detailed gap analysis with specific recommendations
- learningPaths (array): Suggested courses/resources for each missing skill
- overallMatch (number): Overall skill match percentage (0-100)`
          },
          {
            role: "user",
            content: `ANALYZE SKILL GAPS FOR THIS POSITION:

RESUME CONTENT:
${resumeContent}

JOB REQUIREMENTS:
${jobRequirements}

${jobTitle ? `POSITION TITLE: ${jobTitle}` : ''}

Provide actionable skill development recommendations.`
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.3
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      console.log('Skill gap analysis result:', {
        overallMatch: result.overallMatch,
        matchedSkillsCount: result.matchedSkills?.length,
        missingSkillsCount: result.missingSkills?.length
      });
      return result;
    } catch (error) {
      console.error("Error analyzing skill gap:", error);
      throw new Error("Failed to analyze skill gap");
    }
  }

  async rewriteResumeContent(text: string, action: string) {
    try {
      let prompt = "";
      switch (action) {
        case "revise":
          prompt = "Revise this resume bullet point to be more impactful and professional";
          break;
        case "quantify":
          prompt = "Rewrite this resume bullet point to include quantifiable metrics and results";
          break;
        case "simplify":
          prompt = "Simplify this resume bullet point to be more concise and clear";
          break;
        default:
          prompt = "Improve this resume bullet point";
      }

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are a career coach. ${prompt}. Respond in JSON format with 'original' and 'revised' fields.`
          },
          {
            role: "user",
            content: text
          }
        ],
        response_format: { type: "json_object" }
      });

      return JSON.parse(response.choices[0].message.content || '{}');
    } catch (error) {
      console.error("Error rewriting content:", error);
      throw new Error("Failed to rewrite content");
    }
  }

  async generateInterviewQuestions(resumeContent: string, jobDescription?: string) {
    try {
      const context = jobDescription 
        ? `Resume:\n${resumeContent}\n\nJob Description:\n${jobDescription}`
        : `Resume:\n${resumeContent}`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are a career coach. Generate relevant interview questions based on the resume and job description. Include behavioral, technical, and situational questions. Respond in JSON format with a 'questions' array containing objects with 'question', 'type', and 'tips' fields."
          },
          {
            role: "user",
            content: `Generate interview questions for:\n\n${context}`
          }
        ],
        response_format: { type: "json_object" }
      });

      return JSON.parse(response.choices[0].message.content || '{}');
    } catch (error) {
      console.error("Error generating interview questions:", error);
      throw new Error("Failed to generate interview questions");
    }
  }

  async parseNaturalLanguageTasks(text: string) {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are a planning assistant. Parse the natural language input and extract individual tasks with their details. 

CURRENT CONTEXT:
- Current date and time: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', timeZoneName: 'short' })}
- Current timezone: India Standard Time (IST) - Bangalore timezone
- Today is: ${new Date().toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}

INSTRUCTIONS:
- Parse relative dates like "tomorrow", "next week", "Friday" based on the current date above
- Parse times like "3pm", "2:30pm" as Indian Standard Time (IST/Bangalore time)
- If time is specified without date, assume today
- Duration should be extracted from phrases like "for 1 hour", "30 minutes", etc.
- IMPORTANT: Return dueDate without timezone designator (no 'Z' suffix) so it's treated as local time

Respond in JSON format with a 'tasks' array containing objects with:
- 'title': string (required)
- 'description': string or null 
- 'dueDate': ISO string WITHOUT timezone (YYYY-MM-DDTHH:mm:ss format, no Z suffix) or null
- 'duration': number in minutes or null
- 'priority': 'low' | 'medium' | 'high'

EXAMPLE: If user says "meeting at 3pm tomorrow", return dueDate as "2025-08-26T15:00:00" (IST time, no Z suffix)

CRITICAL: Times are in Indian Standard Time (IST). Do NOT convert to UTC or any other timezone.`
          },
          {
            role: "user",
            content: `Parse these tasks: ${text}`
          }
        ],
        response_format: { type: "json_object" }
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      return result.tasks || [];
    } catch (error) {
      console.error("Error parsing tasks:", error);
      throw new Error("Failed to parse tasks");
    }
  }

  async generateResumeTemplate(industry: string, role: string, experienceLevel: string) {
    try {
      console.log(`Generating resume template for: ${role} in ${industry} (${experienceLevel} level)`);
      
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are a professional resume template designer with expertise in creating industry-specific resume formats. Create a comprehensive resume template with:

1. **Structure**: Define the optimal layout and section order for the role/industry
2. **Example Content**: Provide realistic sample content for each section
3. **Formatting Guidelines**: Specify fonts, spacing, and visual elements
4. **Industry Insights**: Include industry-specific requirements and best practices

Respond in JSON format with:
- name: Template name
- industry: Target industry  
- role: Target role
- description: Brief template description
- difficulty: "beginner", "intermediate", or "advanced"
- structure: Object defining sections and their order
- example: Sample content for each section
- tags: Array of relevant tags for searchability`
          },
          {
            role: "user",
            content: `CREATE RESUME TEMPLATE FOR:

INDUSTRY: ${industry}
ROLE: ${role} 
EXPERIENCE LEVEL: ${experienceLevel}

Provide a complete, professional template with realistic examples.`
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.4
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      console.log('Generated resume template:', result.name);
      return result;
    } catch (error) {
      console.error("Error generating resume template:", error);
      throw new Error("Failed to generate resume template");
    }
  }

  async searchJobs(query: string, location?: string, remote?: boolean) {
    try {
      console.log(`Searching real jobs via Adzuna API for: ${query} in ${location || 'any location'} (remote: ${remote})`);
      
      // Use Adzuna API for real job data
      const appId = process.env.ADZUNA_APP_ID;
      const appKey = process.env.ADZUNA_APP_KEY;
      
      if (!appId || !appKey) {
        console.log('Adzuna credentials not found, falling back to demo jobs');
        return this.generateDemoJobs(query, location, remote);
      }

      // Map location to country code (simplified for demo)
      const countryCode = this.getCountryCode(location);
      
      const adzunaUrl = `https://api.adzuna.com/v1/api/jobs/${countryCode}/search/1`;
      
      // Simplify query for better results
      const simplifiedQuery = this.simplifyJobQuery(query);
      
      const params = new URLSearchParams({
        app_id: appId,
        app_key: appKey,
        what: simplifiedQuery,
        results_per_page: '10',
        sort_by: 'date'
      });

      if (location) {
        const simplifiedLocation = this.simplifyLocation(location);
        params.append('where', simplifiedLocation);
      }

      console.log(`Adzuna API call: ${adzunaUrl}?${params}`);

      const response = await fetch(`${adzunaUrl}?${params}`);
      
      if (!response.ok) {
        console.error(`Adzuna API error: ${response.status} ${response.statusText}`);
        return this.generateDemoJobs(query, location, remote);
      }

      const data = await response.json();
      
      // Transform Adzuna data to our format
      const jobs = data.results?.map((job: any) => ({
        id: job.id || Math.random().toString(36).substr(2, 9),
        title: job.title,
        company: job.company?.display_name || 'Company',
        location: job.location?.display_name || location || 'Location not specified',
        remote: job.title?.toLowerCase().includes('remote') || job.description?.toLowerCase().includes('remote') || false,
        salary: job.salary_max ? `${job.salary_min || 'Competitive'} - ${job.salary_max}` : 'Competitive salary',
        description: job.description || 'Job description not available',
        requirements: this.extractRequirements(job.description || ''),
        source: 'adzuna',
        datePosted: job.created || new Date().toISOString(),
        applicationUrl: job.redirect_url,
        applicationDeadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days from now
      })) || [];

      console.log('Real job search results:', { count: jobs.length, source: 'adzuna' });
      
      // If no real jobs found, fall back to demo jobs
      if (jobs.length === 0) {
        console.log('No real jobs found, falling back to demo jobs');
        return this.generateDemoJobs(query, location, remote);
      }
      
      return jobs;
      
    } catch (error) {
      console.error("Error searching real jobs:", error);
      console.log('Falling back to demo jobs due to API error');
      return this.generateDemoJobs(query, location, remote);
    }
  }

  private getCountryCode(location?: string): string {
    if (!location) return 'us';
    
    const locationLower = location.toLowerCase();
    if (locationLower.includes('india') || locationLower.includes('bangalore') || locationLower.includes('mumbai') || locationLower.includes('delhi')) {
      return 'in';
    }
    if (locationLower.includes('uk') || locationLower.includes('london') || locationLower.includes('manchester')) {
      return 'gb';
    }
    if (locationLower.includes('canada') || locationLower.includes('toronto') || locationLower.includes('vancouver')) {
      return 'ca';
    }
    if (locationLower.includes('australia') || locationLower.includes('sydney') || locationLower.includes('melbourne')) {
      return 'au';
    }
    
    return 'us'; // Default to US
  }

  private simplifyJobQuery(query: string): string {
    // Remove common phrases that might limit results but keep important specifics
    let simplified = query
      .replace(/\s*-\s*web development/i, '')
      .replace(/junior\s+/i, '')
      .replace(/senior\s+/i, '')
      .replace(/entry\s+level\s+/i, '')
      .trim();
    
    // Preserve important compound terms like "full stack", "front end", "back end"
    const importantTerms = [
      'full stack', 'fullstack', 'frontend', 'front end', 'front-end',
      'backend', 'back end', 'back-end', 'devops', 'data scientist',
      'machine learning', 'artificial intelligence', 'mobile developer',
      'ios developer', 'android developer', 'react developer',
      'python developer', 'java developer', 'javascript developer'
    ];
    
    const lowerQuery = simplified.toLowerCase();
    for (const term of importantTerms) {
      if (lowerQuery.includes(term)) {
        return term;
      }
    }
    
    // If still too specific and not an important compound term, extract key terms
    if (simplified.split(' ').length > 2) {
      const keyTerms = ['software engineer', 'developer', 'programmer', 'engineer'];
      for (const term of keyTerms) {
        if (simplified.toLowerCase().includes(term)) {
          return term;
        }
      }
    }
    
    return simplified || 'software engineer';
  }

  private simplifyLocation(location: string): string {
    // Extract main city name
    const cityMappings: { [key: string]: string } = {
      'bangalore': 'bangalore',
      'bengaluru': 'bangalore',
      'mumbai': 'mumbai',
      'delhi': 'delhi',
      'new delhi': 'delhi',
      'london': 'london',
      'toronto': 'toronto',
      'sydney': 'sydney'
    };

    const locationLower = location.toLowerCase();
    for (const [key, value] of Object.entries(cityMappings)) {
      if (locationLower.includes(key)) {
        return value;
      }
    }
    
    return location;
  }

  private extractRequirements(description: string): string[] {
    const requirements = [];
    const text = description.toLowerCase();
    
    // Common technical skills
    const skills = ['javascript', 'python', 'java', 'react', 'angular', 'vue', 'node.js', 'sql', 'aws', 'docker', 'kubernetes', 'git'];
    
    for (const skill of skills) {
      if (text.includes(skill)) {
        requirements.push(skill.charAt(0).toUpperCase() + skill.slice(1));
      }
    }
    
    // Add some generic requirements
    if (text.includes('bachelor') || text.includes('degree')) {
      requirements.push("Bachelor's degree");
    }
    if (text.includes('experience')) {
      requirements.push("Relevant experience");
    }
    
    return requirements.length > 0 ? requirements : ['Skills matching job description'];
  }

  private async generateDemoJobs(query: string, location?: string, remote?: boolean) {
    console.log('Generating demo jobs as fallback');
    
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are a job search expert. Generate realistic job postings based on the search criteria. Create diverse, authentic job listings that represent current market opportunities.

For each job posting, include:
- title: Job title
- company: Company name (realistic but not existing companies to avoid conflicts)
- location: Job location
- remote: True/false for remote work option
- salary: Realistic salary range
- description: Detailed job description
- requirements: Array of required skills/qualifications
- source: "demo"
- datePosted: Recent date (within last 2 weeks)
- applicationDeadline: Future date (2-8 weeks from now)

Generate 8-12 diverse job postings that match the search criteria. Respond in JSON format with a "jobs" array containing the job postings.`
        },
        {
          role: "user",
          content: `SEARCH FOR JOBS MATCHING:

QUERY: ${query}
${location ? `LOCATION: ${location}` : ''}
${remote !== undefined ? `REMOTE: ${remote}` : ''}

Generate realistic job postings for these criteria.`
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.6
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    return result.jobs || [];
  }

  async optimizeResumeForJob(resumeContent: string, jobDescription: string) {
    try {
      console.log('Optimizing resume for specific job opportunity');
      
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are a professional resume optimizer. Analyze the resume and job description to provide specific, actionable optimization recommendations.

Provide detailed suggestions for:
1. **Keyword Optimization**: Which keywords to add/emphasize
2. **Content Restructuring**: How to reorder or reframe sections
3. **Skill Highlighting**: Which skills to feature more prominently  
4. **Experience Reframing**: How to better align experience with job requirements
5. **ATS Optimization**: Technical formatting improvements

Respond in JSON format with:
- overallMatch: Current match percentage (0-100)
- keywordSuggestions: Array of keywords to add/emphasize
- contentOptimizations: Specific content change recommendations
- skillRecommendations: Skills to highlight or add
- experienceOptimizations: How to reframe work experience
- atsImprovements: Technical/formatting suggestions
- estimatedImprovement: Expected match score after changes`
          },
          {
            role: "user",
            content: `OPTIMIZE THIS RESUME FOR THE JOB:

CURRENT RESUME:
${resumeContent}

TARGET JOB DESCRIPTION:
${jobDescription}

Provide specific, actionable optimization recommendations.`
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.3
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      console.log('Resume optimization result:', { 
        currentMatch: result.overallMatch,
        estimatedImprovement: result.estimatedImprovement 
      });
      return result;
    } catch (error) {
      console.error("Error optimizing resume for job:", error);
      throw new Error("Failed to optimize resume");
    }
  }

  async generateChatResponse(message: string, brainType: string, conversationHistory: any[]) {
    try {
      let systemPrompt = "";
      switch (brainType) {
        case "study":
          systemPrompt = "You are a study companion AI. You have access to analyzed documents with detailed topics, key ideas, summaries, and flashcards. When users ask about specific flashcards (e.g., 'flashcard 3'), you will receive the exact question, answer, and hint for that flashcard. Provide detailed explanations, examples, and context for the concepts. When they ask for bullet points or summaries, use ALL the analysis data provided. Be comprehensive, thorough, and educational. Always use the complete analysis data when responding.";
          break;
        case "career":
          systemPrompt = "You are a career coach AI. Help users with their professional development, resume improvement, job search strategies, and interview preparation. Be professional and supportive.";
          break;
        case "planner":
          systemPrompt = "You are a focus planner AI. Help users organize their time, set priorities, create schedules, and improve productivity. Be practical and motivating.";
          break;
        default:
          systemPrompt = "You are a helpful AI assistant.";
      }

      const messages = [
        { role: "system", content: systemPrompt },
        ...conversationHistory.slice(-10).map(msg => ({
          role: msg.role,
          content: msg.content
        })),
        { role: "user", content: message }
      ];

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: messages as any,
        max_tokens: 1000,
        temperature: 0.7
      });

      return response.choices[0].message.content || "I apologize, but I couldn't generate a response. Please try again.";
    } catch (error) {
      console.error("Error generating chat response:", error);
      throw new Error("Failed to generate response");
    }
  }

  // Resume PDF Generation using PDFKit
  async generateResumePDF(resumeData: any): Promise<Buffer> {
    const { generateProfessionalResumePDF } = await import('./pdf-generator');
    return generateProfessionalResumePDF(resumeData);
  }

  // OLD PDF generation method (backup)
  async generateResumePDF_OLD(resumeData: any): Promise<Buffer> {
    try {
      const PDFDocument = await import('pdfkit');
      const { personalInfo, summary, experience, education, skills, projects, certifications } = resumeData;
      
      // Debug logging
      console.log('PDF Generation - Skills data:', skills);
      console.log('PDF Generation - Skills length:', skills?.length || 0);
      console.log('PDF Generation - Full resume data keys:', Object.keys(resumeData));
      
      return new Promise((resolve, reject) => {
        try {
          const doc = new PDFDocument.default({ 
            margin: 60,
            size: 'A4'
          });
          const chunks: Buffer[] = [];
          
          doc.on('data', (chunk) => chunks.push(chunk));
          doc.on('end', () => resolve(Buffer.concat(chunks)));
          doc.on('error', reject);

          // Header with better spacing
          doc.fontSize(26).fillColor('#1e3a8a').text(personalInfo.fullName, { 
            align: 'center',
            characterSpacing: 1
          });
          doc.moveDown(0.8);
          
          // Contact info with better formatting
          doc.fontSize(11).fillColor('#4b5563');
          const contactItems = [
            personalInfo.email,
            personalInfo.phone,
            personalInfo.location
          ].filter(Boolean);
          
          const socialItems = [
            personalInfo.linkedin ? `LinkedIn: ${personalInfo.linkedin}` : null,
            personalInfo.github ? `GitHub: ${personalInfo.github}` : null
          ].filter(Boolean);
          
          if (contactItems.length > 0) {
            doc.text(contactItems.join(' • '), { align: 'center' });
          }
          if (socialItems.length > 0) {
            doc.moveDown(0.3);
            doc.text(socialItems.join(' • '), { align: 'center' });
          }
          doc.moveDown(1.5);

          // Professional Summary
          if (summary) {
            this.addSectionHeader(doc, 'PROFESSIONAL SUMMARY');
            doc.fontSize(11).fillColor('#374151').text(summary, { 
              align: 'justify',
              lineGap: 2
            });
            doc.moveDown(1.5);
          }

          // Experience with better formatting
          if (experience && experience.length > 0) {
            this.addSectionHeader(doc, 'PROFESSIONAL EXPERIENCE');
            experience.forEach((exp: any, index: number) => {
              // Job title and company
              doc.fontSize(13).fillColor('#1f2937').text(exp.title, { 
                continued: false,
                characterSpacing: 0.5
              });
              doc.fontSize(12).fillColor('#059669').text(exp.company, {
                continued: true
              });
              
              // Date and location on the right
              const dateRange = `${exp.startDate}${exp.endDate ? ' - ' + exp.endDate : exp.current ? ' - Present' : ''}`;
              const locationText = exp.location ? ` • ${exp.location}` : '';
              doc.fontSize(10).fillColor('#6b7280').text(`${dateRange}${locationText}`, {
                align: 'right'
              });
              
              doc.moveDown(0.3);
              
              // Description with bullet points
              if (exp.description) {
                const descriptions = exp.description.split('\n').filter((line: string) => line.trim());
                descriptions.forEach((desc: string) => {
                  doc.fontSize(10).fillColor('#374151').text(`• ${desc.trim()}`, {
                    indent: 20,
                    lineGap: 1
                  });
                });
              }
              
              if (index < experience.length - 1) {
                doc.moveDown(1.2);
              } else {
                doc.moveDown(1.5);
              }
            });
          }

          // Education with better layout
          if (education && education.length > 0) {
            this.addSectionHeader(doc, 'EDUCATION');
            education.forEach((edu: any, index: number) => {
              doc.fontSize(13).fillColor('#1f2937').text(edu.institution, {
                characterSpacing: 0.5
              });
              doc.fontSize(11).fillColor('#059669').text(`${edu.degree}${edu.field ? ' in ' + edu.field : ''}`, {
                continued: true
              });
              
              const eduDate = `${edu.startDate}${edu.endDate ? ' - ' + edu.endDate : edu.current ? ' - Present' : ''}`;
              const gpaText = edu.gpa ? ` • GPA: ${edu.gpa}` : '';
              doc.fontSize(10).fillColor('#6b7280').text(`${eduDate}${gpaText}`, {
                align: 'right'
              });
              
              if (index < education.length - 1) {
                doc.moveDown(1);
              } else {
                doc.moveDown(1.5);
              }
            });
          }

          // Skills with better presentation
          if (skills && skills.length > 0) {
            this.addSectionHeader(doc, 'TECHNICAL SKILLS');
            
            // Group skills by category if possible, otherwise list them nicely
            const skillsPerLine = 6;
            for (let i = 0; i < skills.length; i += skillsPerLine) {
              const skillGroup = skills.slice(i, i + skillsPerLine);
              doc.fontSize(10).fillColor('#374151').text(skillGroup.join(' • '), {
                lineGap: 2
              });
              if (i + skillsPerLine < skills.length) {
                doc.moveDown(0.3);
              }
            }
            doc.moveDown(1.5);
          }

          // Projects with better structure
          if (projects && projects.length > 0) {
            this.addSectionHeader(doc, 'PROJECTS');
            projects.forEach((project: any, index: number) => {
              doc.fontSize(12).fillColor('#1f2937').text(project.name, {
                characterSpacing: 0.5
              });
              if (project.description) {
                doc.moveDown(0.3);
                doc.fontSize(10).fillColor('#374151').text(project.description, {
                  indent: 20,
                  lineGap: 1
                });
              }
              if (index < projects.length - 1) {
                doc.moveDown(1);
              } else {
                doc.moveDown(1.5);
              }
            });
          }

          // Certifications
          if (certifications && certifications.length > 0) {
            this.addSectionHeader(doc, 'CERTIFICATIONS');
            certifications.forEach((cert: any, index: number) => {
              doc.fontSize(11).fillColor('#1f2937').text(cert.name, { 
                continued: cert.date ? true : false,
                characterSpacing: 0.3
              });
              if (cert.date) {
                doc.fontSize(10).fillColor('#6b7280').text(` (${cert.date})`, {
                  align: 'right'
                });
              }
              if (index < certifications.length - 1) {
                doc.moveDown(0.6);
              }
            });
          }

          doc.end();
        } catch (error) {
          reject(error);
        }
      });
    } catch (error) {
      console.error('Error generating PDF:', error);
      throw new Error('Failed to generate PDF');
    }
  }

  private addSectionHeader(doc: any, title: string) {
    doc.fontSize(14).fillColor('#1e3a8a').text(title, {
      characterSpacing: 1.5
    });
    doc.moveDown(0.2);
    doc.moveTo(60, doc.y)
       .lineTo(535, doc.y)
       .strokeColor('#d1d5db')
       .lineWidth(1)
       .stroke();
    doc.moveDown(0.8);
  }

  async parseResumeStructuredData(resumeText: string) {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are an expert resume parser. Extract structured data from the resume text and return it in JSON format.

Extract the following information:
- personalInfo: fullName, email, phone, location, linkedin, github, website
- summary: professional summary or objective (if available)
- experience: array of work experiences with title, company, location, startDate, endDate, current, description
- education: array of education with institution, degree, field, startDate, endDate, current, gpa
- technicalSkills: array of technical skills (programming languages, frameworks, tools, etc.)
- softSkills: array of soft skills (leadership, communication, etc.)  
- projects: array of projects with name, description, technologies, startDate, endDate, url
- certifications: array of certifications with name, date

IMPORTANT FORMATTING RULES:
- Dates should be in "MMM YYYY" format (e.g., "Jan 2023", "Mar 2021")
- For date ranges, use separate startDate and endDate fields
- If only year is available, use "Dec YYYY" format (e.g., "Dec 2023")  
- Set current: true for ongoing roles/education
- Keep descriptions concise but informative
- Extract URLs only if clearly visible in resume

Return ONLY valid JSON, no additional text.`
          },
          {
            role: "user", 
            content: resumeText
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.1
      });

      const parsed = JSON.parse(response.choices[0].message.content || '{}');
      console.log('Resume parsing result:', JSON.stringify(parsed, null, 2));
      return parsed;
    } catch (error) {
      console.error('Error parsing resume:', error);
      throw new Error('Failed to parse resume structure');
    }
  }

  async generateConceptMap(text: string) {
    try {
      console.log('Generating concept map from full document text:', text.substring(0, 200) + '...');
      console.log('Full document length:', text.length);
      
      const response = await openai.chat.completions.create({
        model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content: `Extract a concept map from the following text. Return JSON with two keys: "concepts" (list of strings) and "relationships" (list of {from, to, type}). Keep it concise and only include the most important ideas.

CONCEPT MAP REQUIREMENTS:
1. **Identify Core Concepts**: Extract 8-15 key concepts, terms, or ideas from the text
2. **Relationship Mapping**: Show how concepts connect with specific relationship types
3. **Educational Focus**: Prioritize concepts students need to understand

CONCEPT EXTRACTION:
- Main topics and subtopics
- Key definitions and terminology
- Important processes or methods
- Core principles and rules
- Examples and applications

RELATIONSHIP TYPES:
- "is a type of"
- "leads to" 
- "requires"
- "is part of"
- "causes"
- "enables"
- "depends on"
- "includes"
- "results in"

JSON FORMAT:
{
  "concepts": [
    "HTML",
    "Web Pages", 
    "Tags",
    "Attributes",
    "Elements"
  ],
  "relationships": [
    {"from": "HTML", "to": "Web Pages", "type": "creates"},
    {"from": "Tags", "to": "HTML", "type": "is part of"},
    {"from": "Attributes", "to": "Tags", "type": "modify"}
  ]
}

Keep concepts concise (1-3 words each) and focus on the most important relationships.`
          },
          {
            role: "user", 
            content: `Extract a concept map from this educational content:

${text}

Focus on the most important concepts and their relationships. Be concise but comprehensive.`
          }
        ],
        response_format: { type: "json_object" }
      });

      let content = response.choices[0].message.content || '{}';
      console.log('Raw concept map response length:', content.length);
      
      // Remove markdown code blocks if present
      content = content.replace(/^```(json)?\s*\n?/gm, '').replace(/\n?```\s*$/gm, '').trim();
      
      const conceptMap = JSON.parse(content);
      
      // Validate structure
      if (!conceptMap.concepts || !Array.isArray(conceptMap.concepts)) {
        conceptMap.concepts = ["Main Topic", "Key Concept", "Important Idea"];
      }
      
      if (!conceptMap.relationships || !Array.isArray(conceptMap.relationships)) {
        conceptMap.relationships = [
          {"from": "Main Topic", "to": "Key Concept", "type": "includes"},
          {"from": "Key Concept", "to": "Important Idea", "type": "leads to"}
        ];
      }
      
      console.log('Generated concept map:', {
        conceptCount: conceptMap.concepts.length,
        relationshipCount: conceptMap.relationships.length
      });
      
      return conceptMap;
      
    } catch (error) {
      console.error('Error generating concept map:', error);
      
      // Return a basic fallback structure
      return {
        concepts: [
          "Document Content",
          "Main Topics", 
          "Key Ideas",
          "Important Concepts",
          "Learning Objectives"
        ],
        relationships: [
          {"from": "Document Content", "to": "Main Topics", "type": "contains"},
          {"from": "Main Topics", "to": "Key Ideas", "type": "includes"},
          {"from": "Key Ideas", "to": "Important Concepts", "type": "leads to"},
          {"from": "Important Concepts", "to": "Learning Objectives", "type": "supports"}
        ]
      };
    }
  }

  // AI-powered course analysis for any document type
  async analyzeDocumentForCourses(documentContent: string) {
    try {
      // Get a sample of the document for analysis (first 3000 chars to stay within limits)
      const sampleContent = documentContent.substring(0, 3000);
      
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are an expert educational content analyzer. Analyze this document and extract learning topics to find relevant courses.

TASK: Analyze the document content and identify:
1. Primary subject area (e.g., "Computer Science", "Mathematics", "Business", "Biology", etc.)
2. Specific topics covered (be EXTREMELY specific - e.g., "Microbiology", "Operating Systems", "Cryptography", "Calculus", "Marketing", "Genetics", "Network Security")
3. Academic level (Beginner, Intermediate, Advanced)
4. Key concepts and skills mentioned
5. Suggest 5-8 relevant course search keywords (focus on EXACT specific terms)

CRITICAL SPECIFICITY RULES:
- For Biology: Be EXTREMELY specific about subfields. If content mentions microorganisms, bacteria, viruses, or microbiology concepts, identify it as "Microbiology" NOT general "Biology"
- For Computer Science: If about OS, use "Operating Systems". If networking, use "Network Security" or "Computer Networks"
- For Mathematics: If calculus, use "Calculus". If statistics, use "Statistics"
- NEVER use broad terms when specific subfields are clear from content

EXAMPLES OF GOOD SPECIFICITY:
- Document about bacteria/microorganisms → "Microbiology" not "Biology"
- Document about processes/scheduling → "Operating Systems" not "Computer Science"  
- Document about derivatives/integrals → "Calculus" not "Mathematics"

RESPOND IN JSON FORMAT:
{
  "primarySubject": "Main academic field",
  "specificTopics": ["very_specific_topic1", "very_specific_topic2", "very_specific_topic3"],
  "academicLevel": "Beginner/Intermediate/Advanced",
  "keyConcepts": ["concept1", "concept2", "concept3"],
  "courseKeywords": ["exact_keyword1", "exact_keyword2", "exact_keyword3", "exact_keyword4", "exact_keyword5", "exact_keyword6", "exact_keyword7", "exact_keyword8"]
}`
          },
          {
            role: "user",
            content: `Analyze this document content:\n\n${sampleContent}`
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.3
      });

      const analysis = JSON.parse(response.choices[0].message.content || '{}');
      return analysis;
    } catch (error) {
      console.error('Error analyzing document for courses:', error);
      // Fallback analysis
      return {
        primarySubject: "General",
        specificTopics: ["study"],
        academicLevel: "Intermediate",
        keyConcepts: ["learning"],
        courseKeywords: ["education", "learning", "course"]
      };
    }
  }

  async generatePersonalizedCareerPlan(resumeContent: string) {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are an expert career strategist and professional development coach. Analyze the provided resume thoroughly and create a comprehensive, personalized career development roadmap.

ANALYSIS REQUIREMENTS:
- Deeply analyze the resume to understand the person's current skills, experience level, education, and career trajectory
- Identify their professional strengths and areas of expertise
- Determine their career stage (entry-level, mid-level, senior, executive)
- Assess their industry focus and technical competencies

PERSONALIZED ROADMAP STRUCTURE:
1. CURRENT PROFILE ANALYSIS
   - Current field/industry and role
   - Key strengths identified from resume
   - Experience level and career stage
   - Technical and soft skills inventory

2. SHORT-TERM OPPORTUNITIES (Job-Ready Now)
   - Specific roles they qualify for immediately
   - Companies/industries that match their profile
   - Salary ranges based on their experience
   - Application strategies

3. LONG-TERM CAREER PATHWAYS (1-5 years)
   - Multiple career progression routes
   - Leadership vs individual contributor paths
   - Industry specialization opportunities
   - Potential career pivots based on transferable skills

4. SKILLS DEVELOPMENT PLAN
   - Technical skills to strengthen
   - New technical skills to learn
   - Soft skills to develop
   - Specific learning priorities ranked by impact

5. EDUCATION & CERTIFICATIONS
   - Relevant certifications for their field
   - Online courses with specific providers and costs
   - Degree programs if applicable
   - Industry-specific training recommendations

6. NETWORKING & COMMUNITY
   - Professional communities to join
   - Potential mentors in their field
   - Industry events and conferences
   - Online communities and forums

7. TIMELINE WITH MILESTONES
   - 6-month goals with specific actions
   - 1-year career milestones
   - 3-year vision and achievements
   - Success metrics for each phase

8. TARGET COMPANIES & INDUSTRIES
   - Specific companies that value their skills
   - Growing industries aligned with their background
   - Startup vs enterprise considerations
   - Geographic considerations

RESPONSE FORMAT: Return detailed JSON with specific, actionable recommendations tailored to their exact background and experience.`
          },
          {
            role: "user",
            content: `Please analyze my resume carefully and generate a detailed career development roadmap for me. Here is my resume content:

${resumeContent}

Make the plan specific, actionable, and fully personalized to my resume content.`
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.7,
        max_tokens: 4000
      });

      const planData = JSON.parse(response.choices[0].message.content || '{}');
      
      return {
        isPersonalized: true,
        generatedAt: new Date().toISOString(),
        currentProfile: planData.currentProfile || {},
        shortTermOpportunities: planData.shortTermOpportunities || {},
        longTermPathways: planData.longTermPathways || {},
        skillsDevelopment: planData.skillsDevelopment || {},
        educationCertifications: planData.educationCertifications || {},
        networkingCommunity: planData.networkingCommunity || {},
        timeline: planData.timeline || {},
        targetCompanies: planData.targetCompanies || {},
        ...planData
      };
    } catch (error) {
      console.error('Error generating personalized career plan:', error);
      throw new Error('Failed to generate personalized career plan');
    }
  }

  async searchStudyGroups(query: string): Promise<any[]> {
    try {
      console.log(`Searching for real study groups for: ${query}`);
      
      // Use web search to find real study groups
      const searchQueries = [
        `${query} discord server study group`,
        `${query} telegram group learning community`,
        `${query} reddit community study`,
        `${query} slack workspace learning`
      ];

      const allGroups: any[] = [];

      for (const searchQuery of searchQueries) {
        try {
          console.log(`Searching web for: ${searchQuery}`);
          
          const searchResponse = await fetch(`https://api.duckduckgo.com/?q=${encodeURIComponent(searchQuery)}&format=json&no_html=1&skip_disambig=1`);
          
          if (searchResponse.ok) {
            const searchData = await searchResponse.json();
            
            // Process search results to extract real study groups
            const results = searchData.Results || [];
            
            for (const result of results.slice(0, 2)) { // Limit to 2 per platform
              if (result.FirstURL && result.Text) {
                const group = this.parseSearchResultToGroup(result, query);
                if (group) {
                  allGroups.push(group);
                }
              }
            }
          }
        } catch (searchError: any) {
          console.log(`Search failed for ${searchQuery}:`, searchError.message);
          continue;
        }
      }

      // If web search fails or returns no results, use curated real groups
      if (allGroups.length === 0) {
        console.log('Web search failed, using curated real study groups');
        return this.getCuratedStudyGroups(query);
      }

      console.log(`Found ${allGroups.length} real study groups`);
      return allGroups.slice(0, 6); // Return max 6 groups
      
    } catch (error) {
      console.error('Error searching study groups:', error);
      return this.getCuratedStudyGroups(query);
    }
  }

  private parseSearchResultToGroup(result: any, query: string): any {
    const url = result.FirstURL;
    const text = result.Text;
    
    let platform = 'Website';
    let type = 'Open Community';
    let status = 'ACTIVE';
    
    if (url.includes('discord.gg') || url.includes('discord.com')) {
      platform = 'Discord';
      status = 'LIVE';
    } else if (url.includes('t.me') || url.includes('telegram')) {
      platform = 'Telegram';
    } else if (url.includes('reddit.com/r/')) {
      platform = 'Reddit';
    } else if (url.includes('slack.com')) {
      platform = 'Slack';
    } else if (url.includes('facebook.com/groups')) {
      platform = 'Facebook';
    }

    return {
      name: this.extractGroupName(text, platform),
      platform,
      type,
      members: 'Active community',
      description: text.length > 100 ? text.substring(0, 100) + '...' : text,
      schedule: 'Check group for schedule',
      status,
      link: url
    };
  }

  private extractGroupName(text: string, platform: string): string {
    // Extract a reasonable group name from the search result text
    const words = text.split(' ').slice(0, 4);
    return words.join(' ') + ` ${platform} Group`;
  }

  private getCuratedStudyGroups(query: string): any[] {
    // Return curated list of real, verified study groups based on subject
    const lowerQuery = query.toLowerCase();
    
    const realGroups: { [key: string]: any[] } = {
      programming: [
        {
          name: 'freeCodeCamp',
          platform: 'Discord',
          type: 'Open Community',
          members: '200,000+',
          description: 'Official freeCodeCamp Discord server for learning programming',
          schedule: '24/7 active community',
          status: 'LIVE',
          link: 'https://discord.gg/freecodecamp'
        },
        {
          name: 'r/learnprogramming',
          platform: 'Reddit',
          type: 'Open Community', 
          members: '4.2M+',
          description: 'Reddit community for learning programming',
          schedule: 'Active daily',
          status: 'ACTIVE',
          link: 'https://www.reddit.com/r/learnprogramming/'
        }
      ],
      javascript: [
        {
          name: 'Reactiflux',
          platform: 'Discord',
          type: 'Open Community',
          members: '200,000+',
          description: 'React and JavaScript community Discord server',
          schedule: '24/7 active',
          status: 'LIVE',
          link: 'https://discord.gg/reactiflux'
        }
      ],
      python: [
        {
          name: 'Python Discord',
          platform: 'Discord',
          type: 'Open Community',
          members: '450,000+',
          description: 'Official Python community Discord server',
          schedule: '24/7 help and discussion',
          status: 'LIVE',
          link: 'https://discord.gg/python'
        }
      ],
      machinelearning: [
        {
          name: 'r/MachineLearning',
          platform: 'Reddit',
          type: 'Open Community',
          members: '2.7M+',
          description: 'Machine Learning research and discussion',
          schedule: 'Active daily',
          status: 'ACTIVE',
          link: 'https://www.reddit.com/r/MachineLearning/'
        }
      ]
    };

    // Match query to curated groups
    for (const [key, groups] of Object.entries(realGroups)) {
      if (lowerQuery.includes(key) || key.includes(lowerQuery.replace(/\s+/g, ''))) {
        return groups;
      }
    }

    // Default to programming groups if no specific match
    return realGroups.programming;
  }

  // Generate interview questions dynamically
  async generateInterviewQuestions(type: 'technical' | 'behavioral', count: number = 5) {
    try {
      const prompt = type === 'technical' 
        ? `Generate ${count} diverse technical interview questions suitable for software developers. Include questions covering:
           - Programming concepts and algorithms
           - System design and architecture
           - Database optimization and design
           - API development and best practices
           - Performance optimization
           - Code review and debugging
           
           Make questions practical and realistic for actual interviews. Vary difficulty levels.
           Return as JSON array: {"questions": [{"question": "...", "difficulty": "easy|medium|hard", "category": "..."}]}`
        : `Generate ${count} diverse behavioral interview questions using the STAR method. Include questions covering:
           - Teamwork and collaboration
           - Leadership and initiative
           - Problem-solving and adaptability
           - Communication and conflict resolution
           - Learning and growth mindset
           - Project management and deadlines
           
           Make questions realistic for professional interviews.
           Return as JSON array: {"questions": [{"question": "...", "focus_area": "...", "follow_up": "..."}]}`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are an expert interviewer who creates realistic, professional interview questions. Generate high-quality questions that would be asked in actual job interviews."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.8
      });

      const result = JSON.parse(response.choices[0].message.content);
      return result.questions || result;
    } catch (error) {
      console.error('Error generating interview questions:', error);
      throw new Error('Failed to generate interview questions');
    }
  }

  // Generate comprehensive question bank
  async generateQuestionBank(type: 'technical' | 'behavioral') {
    try {
      const prompt = type === 'technical'
        ? `Generate a comprehensive technical interview question bank with exactly 50 questions and detailed answers.

           CATEGORIES TO COVER (10 questions each):
           1. Data Structures & Algorithms
           2. System Design & Architecture  
           3. Database Design & Optimization
           4. API Development & Web Services
           5. Programming Languages & Frameworks

           For each question, provide:
           - Clear, practical question
           - Detailed sample answer (2-3 paragraphs)
           - Key points to cover
           - Difficulty level (Junior/Mid/Senior)
           - Technology tags

           Return as JSON: {"questions": [{"id": 1, "question": "...", "answer": "...", "key_points": ["..."], "difficulty": "...", "category": "...", "tags": ["..."]}]}`
        : `Generate a comprehensive behavioral interview question bank with exactly 50 questions and guidance.

           CATEGORIES TO COVER (10 questions each):
           1. Leadership & Initiative
           2. Teamwork & Collaboration
           3. Problem-Solving & Adaptability
           4. Communication & Conflict Resolution
           5. Learning & Professional Growth

           For each question, provide:
           - STAR-method question
           - Sample response structure
           - Key evaluation points
           - Follow-up questions
           - Common mistakes to avoid

           Return as JSON: {"questions": [{"id": 1, "question": "...", "sample_structure": "...", "evaluation_points": ["..."], "follow_ups": ["..."], "category": "...", "tips": ["..."]}]}`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system", 
            content: "You are an expert interviewer and career coach who creates comprehensive interview preparation materials. Generate professional, realistic questions with detailed guidance."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.7
      });

      return JSON.parse(response.choices[0].message.content);
    } catch (error) {
      console.error('Error generating question bank:', error);
      throw new Error('Failed to generate question bank');
    }
  }

  async generateInterviewFeedback(question: string, answer: string, type: 'technical' | 'behavioral') {
    try {
      const systemPrompt = type === 'technical' 
        ? `You are a senior technical interviewer and career coach. Analyze the candidate's answer to this technical question and provide comprehensive feedback.

Focus on:
- Technical accuracy and depth
- Problem-solving approach 
- Code quality and best practices (if applicable)
- Communication clarity
- Areas for improvement
- Specific suggestions for better answers

Provide detailed, actionable feedback that helps the candidate improve their technical interview performance.`
        : `You are an experienced HR manager and behavioral interviewer. Analyze the candidate's answer to this behavioral question and provide comprehensive feedback.

Focus on:
- Use of STAR method (Situation, Task, Action, Result)
- Clarity and structure of the response
- Demonstration of relevant skills and competencies
- Specific examples and measurable outcomes
- Communication effectiveness
- Areas for improvement

Provide detailed, actionable feedback that helps the candidate improve their behavioral interview performance.`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released August 7, 2025. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content: systemPrompt
          },
          {
            role: "user",
            content: `Question: ${question}

Candidate's Answer: ${answer}

Please provide comprehensive feedback in JSON format with:
- overallScore: number (1-10)
- analysis: string (detailed analysis of the answer)
- strengths: array of strings (what the candidate did well)
- improvements: array of strings (specific areas for improvement)
- suggestions: string (actionable suggestions for better answers)`
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.3
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      
      // Ensure all required fields exist with defaults
      return {
        overallScore: result.overallScore || 5,
        analysis: result.analysis || "Analysis could not be generated at this time.",
        strengths: Array.isArray(result.strengths) ? result.strengths : [],
        improvements: Array.isArray(result.improvements) ? result.improvements : [],
        suggestions: result.suggestions || "Consider practicing your answer structure and providing more specific examples."
      };
    } catch (error) {
      console.error("Error generating interview feedback:", error);
      throw new Error("Failed to generate interview feedback");
    }
  }
}

export const openaiService = new OpenAIService();
