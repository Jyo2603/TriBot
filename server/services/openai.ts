import OpenAI from "openai";

// The newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

class OpenAIService {
  async summarizeDocument(text: string) {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are an expert document analyzer and educational content creator. Create a comprehensive analysis of this document.

SUMMARY REQUIREMENTS:
- Write a clear, engaging 2-3 paragraph summary
- Start with the document's main purpose and scope
- Highlight the most important concepts and their significance
- Use professional, accessible language
- Make it informative and well-structured

KEY IDEAS REQUIREMENTS:
- Identify the 5-8 most important concepts from the document
- For each concept, write comprehensive explanations that include:
  * WHY this concept is important and relevant
  * HOW it works or is implemented
  * WHERE it's commonly used or applied
  * WHAT makes it significant in the context
- Make explanations 2-3 sentences minimum, informative and educational
- Focus on concepts that readers need to understand most

DETAILED ANALYSIS REQUIREMENTS:
1. Extract ALL main topics, subtopics, sub-subtopics, and concepts
2. Include ALL specific items mentioned (CSS properties, techniques, methods, values, etc.)
3. Include ALL examples and code snippets mentioned
4. Include ALL advantages, disadvantages, and comparisons
5. Create a complete hierarchical breakdown - imagine creating the most detailed table of contents possible

For CSS documents, extract:
- All CSS properties (font-family, font-size, color, etc.)
- All CSS units (px, em, rem, %, etc.)
- All CSS values and examples
- All selectors and specificity rules
- All advantages/disadvantages mentioned
- All syntax examples and code snippets

For any document, extract:
- Every numbered section and subsection
- Every bullet point and list item
- Every definition and explanation
- Every example and illustration
- Every comparison and contrast
- Every advantage and disadvantage

RESPOND IN JSON FORMAT:
{
  "summary": "Write a comprehensive, well-structured 2-3 paragraph summary that clearly explains what this document is about, its key concepts, and why it's important. Make it engaging and informative.",
  "detailedTopics": [
    {
      "mainTopic": "Major Topic Name",
      "subtopics": ["Every subtopic mentioned", "Include ALL subsections", "Be extremely comprehensive"],
      "keyPoints": ["All important details", "All specific examples", "All technical information"]
    }
  ],
  "keyIdeas": [
    {"concept": "Important concept", "explanation": "Write clear, comprehensive explanations that explain WHY this concept is important, HOW it works, and WHERE it's commonly used. Make each explanation informative and educational, 2-3 sentences minimum."}
  ]
}

BE EXTREMELY THOROUGH. Extract every single topic, concept, and detail mentioned in the document.`
          },
          {
            role: "user",
            content: `Extract EVERY SINGLE TOPIC AND SUBTOPIC from this document. Be extremely comprehensive and detailed:\n\n${text}`
          }
        ],
        response_format: { type: "json_object" }
      });

      return JSON.parse(response.choices[0].message.content || '{}');
    } catch (error) {
      console.error("Error summarizing document:", error);
      throw new Error("Failed to summarize document");
    }
  }

  async generateFlashcards(text: string, count: number = 10) {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are an expert educational content creator specializing in effective learning materials. Generate ${count} high-quality flashcards from the given text.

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
      
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are a professional career coach with 10+ years of experience. Analyze the resume objectively and consistently. Provide a detailed analysis with a score out of 10 based on: content quality (3 pts), formatting/structure (2 pts), achievements quantification (2 pts), keywords relevance (2 pts), overall impact (1 pt). Be consistent in your scoring. Respond in JSON format with 'score', 'strengths', 'weaknesses', 'suggestions', and 'clarity' fields."
          },
          {
            role: "user",
            content: `RESUME CONTENT TO ANALYZE:\n\n${resumeContent}\n\nProvide a thorough analysis with specific feedback based on the actual content above.`
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.3 // Lower temperature for more consistent results
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      console.log('Resume analysis result:', { score: result.score, strengthsCount: result.strengths?.length });
      return result;
    } catch (error) {
      console.error("Error analyzing resume:", error);
      throw new Error("Failed to analyze resume");
    }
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

1. **Industry Insights**: Analyze the resume specifically for ${industry || 'the relevant'} industry standards, trends, and expectations
2. **Section-by-Section Scoring**: Rate each resume section (Header, Summary, Experience, Skills, Education) on a 0-10 scale
3. **Keyword Density Analysis**: Calculate the frequency and placement effectiveness of key terms
4. **Improvement Areas**: Identify specific areas that need enhancement for better ATS performance
5. **Advanced Match Analysis**: Deep keyword matching with synonyms and related terms

Respond in JSON format with these fields:
- matchScore (0-100): Overall ATS compatibility score  
- matchedKeywords (array): Keywords found in both documents
- missingKeywords (array): Critical keywords missing from resume
- suggestions (array): Specific improvement recommendations
- industryInsights (object): Industry-specific analysis and recommendations
- sectionScores (object): Scores for each resume section
- improvementAreas (array): Priority areas for enhancement
- keywordDensity (object): Frequency analysis of important terms`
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
            content: "You are a planning assistant. Parse the natural language input and extract individual tasks with their details. Respond in JSON format with a 'tasks' array containing objects with 'title', 'description', 'dueDate' (ISO string or null), 'duration' (in minutes), and 'priority' fields."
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
    // Remove common phrases that might limit results
    let simplified = query
      .replace(/\s*-\s*web development/i, '')
      .replace(/junior\s+/i, '')
      .replace(/senior\s+/i, '')
      .replace(/entry\s+level\s+/i, '')
      .trim();
    
    // If still too specific, extract key terms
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
          systemPrompt = "You are a study companion AI. You have access to a analyzed document with detailed topics, key ideas, and summary. When users ask for bullet points, summaries, or explanations, use ALL the analysis data provided in the conversation context. If they ask for 'bullet point summary of all topics', provide bullets for EVERY topic and subtopic that was analyzed, not just the first few. Be comprehensive, thorough, and educational. Always use the complete analysis data when responding.";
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

  // Resume PDF Generation
  async generateResumePDF(resumeData: any): Promise<Buffer> {
    try {
      // Import html-pdf-node dynamically
      const htmlPdf = await import('html-pdf-node');
      
      // Generate HTML from resume data
      const html = this.generateResumeHTML(resumeData);
      
      const options = {
        format: 'A4',
        margin: { top: '0.5in', right: '0.5in', bottom: '0.5in', left: '0.5in' },
        printBackground: true,
        preferCSSPageSize: true
      };

      const file = { content: html };
      const pdfBuffer = await htmlPdf.generatePdf(file, options);
      
      return pdfBuffer;
    } catch (error) {
      console.error('Error generating PDF:', error);
      throw new Error('Failed to generate PDF');
    }
  }

  private generateResumeHTML(resumeData: any): string {
    const { personalInfo, summary, experience, education, skills, projects, certifications } = resumeData;
    
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${personalInfo.fullName} - Resume</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
      line-height: 1.4; 
      color: #333; 
      font-size: 11px;
    }
    .container { max-width: 8.5in; margin: 0 auto; padding: 0.5in; }
    .header { text-align: center; margin-bottom: 20px; padding-bottom: 15px; border-bottom: 2px solid #2563eb; }
    .name { font-size: 24px; font-weight: bold; color: #1e40af; margin-bottom: 8px; }
    .contact { font-size: 10px; color: #666; }
    .section { margin-bottom: 18px; }
    .section-title { 
      font-size: 14px; 
      font-weight: bold; 
      color: #1e40af; 
      margin-bottom: 8px; 
      text-transform: uppercase;
      border-bottom: 1px solid #e5e7eb;
      padding-bottom: 2px;
    }
    .summary { text-align: justify; line-height: 1.5; }
    .experience-item, .education-item { margin-bottom: 12px; }
    .job-title { font-weight: bold; color: #1f2937; }
    .company { font-weight: 600; color: #4b5563; }
    .date-location { font-size: 10px; color: #6b7280; margin-bottom: 4px; }
    .description { margin-top: 4px; }
    .description ul { margin-left: 15px; }
    .description li { margin-bottom: 2px; }
    .skills-container { display: flex; flex-wrap: wrap; gap: 6px; }
    .skill { 
      background: #f3f4f6; 
      padding: 3px 8px; 
      border-radius: 12px; 
      font-size: 10px;
      border: 1px solid #d1d5db;
    }
    .two-column { display: flex; justify-content: space-between; align-items: baseline; }
    .institution { font-weight: 600; color: #1f2937; }
    .degree { color: #4b5563; }
    @media print {
      body { font-size: 10px; }
      .container { padding: 0.3in; }
    }
  </style>
</head>
<body>
  <div class="container">
    <!-- Header -->
    <div class="header">
      <div class="name">${personalInfo.fullName}</div>
      <div class="contact">
        ${personalInfo.email}${personalInfo.phone ? ' • ' + personalInfo.phone : ''}${personalInfo.location ? ' • ' + personalInfo.location : ''}
        ${personalInfo.linkedin ? '<br>LinkedIn: ' + personalInfo.linkedin : ''}${personalInfo.github ? ' • GitHub: ' + personalInfo.github : ''}
      </div>
    </div>

    <!-- Professional Summary -->
    ${summary ? `
    <div class="section">
      <div class="section-title">Professional Summary</div>
      <div class="summary">${summary}</div>
    </div>
    ` : ''}

    <!-- Experience -->
    ${experience && experience.length > 0 ? `
    <div class="section">
      <div class="section-title">Professional Experience</div>
      ${experience.map((exp: any) => `
        <div class="experience-item">
          <div class="two-column">
            <div>
              <div class="job-title">${exp.title}</div>
              <div class="company">${exp.company}</div>
            </div>
            <div class="date-location">
              ${exp.startDate}${exp.endDate ? ' - ' + exp.endDate : exp.current ? ' - Present' : ''}
              ${exp.location ? ' • ' + exp.location : ''}
            </div>
          </div>
          ${exp.description ? `<div class="description">${exp.description.replace(/\n/g, '<br>')}</div>` : ''}
        </div>
      `).join('')}
    </div>
    ` : ''}

    <!-- Education -->
    ${education && education.length > 0 ? `
    <div class="section">
      <div class="section-title">Education</div>
      ${education.map((edu: any) => `
        <div class="education-item">
          <div class="two-column">
            <div>
              <div class="institution">${edu.institution}</div>
              <div class="degree">${edu.degree}${edu.field ? ' in ' + edu.field : ''}</div>
            </div>
            <div class="date-location">
              ${edu.startDate}${edu.endDate ? ' - ' + edu.endDate : edu.current ? ' - Present' : ''}
              ${edu.gpa ? ' • GPA: ' + edu.gpa : ''}
            </div>
          </div>
        </div>
      `).join('')}
    </div>
    ` : ''}

    <!-- Skills -->
    ${skills && skills.length > 0 ? `
    <div class="section">
      <div class="section-title">Skills</div>
      <div class="skills-container">
        ${skills.map((skill: string) => `<span class="skill">${skill}</span>`).join('')}
      </div>
    </div>
    ` : ''}

    <!-- Projects -->
    ${projects && projects.length > 0 ? `
    <div class="section">
      <div class="section-title">Projects</div>
      ${projects.map((project: any) => `
        <div class="experience-item">
          <div class="job-title">${project.name}</div>
          ${project.description ? `<div class="description">${project.description}</div>` : ''}
        </div>
      `).join('')}
    </div>
    ` : ''}

    <!-- Certifications -->
    ${certifications && certifications.length > 0 ? `
    <div class="section">
      <div class="section-title">Certifications</div>
      ${certifications.map((cert: any) => `
        <div class="education-item">
          <div class="two-column">
            <div class="institution">${cert.name}</div>
            <div class="date-location">${cert.date || ''}</div>
          </div>
        </div>
      `).join('')}
    </div>
    ` : ''}
  </div>
</body>
</html>`;
  }
}

export const openaiService = new OpenAIService();
