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
            content: "You are a study assistant. Create a concise summary and extract key ideas from the given document. Respond in JSON format with 'summary' and 'keyIdeas' fields. The keyIdeas should be an array of objects with 'concept' and 'explanation' fields."
          },
          {
            role: "user",
            content: `Please summarize this document and extract key ideas:\n\n${text}`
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
            content: `You are an educational assistant. Generate ${count} effective flashcards from the given text. Each flashcard should have a 'front' (question/term), 'back' (detailed answer/definition), and 'hint' (helpful clue without giving away the answer). Create questions that test understanding of the most important concepts. Make the questions challenging but answerable from the provided content. Hints should guide thinking without revealing the answer directly. Respond in JSON format with a 'flashcards' array containing objects with 'front', 'back', and 'hint' fields.`
          },
          {
            role: "user",
            content: `Generate flashcards from this text:\n\n${text}`
          }
        ],
        response_format: { type: "json_object" }
      });

      return JSON.parse(response.choices[0].message.content || '{}');
    } catch (error) {
      console.error("Error generating flashcards:", error);
      throw new Error("Failed to generate flashcards");
    }
  }

  async generateQuiz(text: string, difficulty: string = "medium", questionCount: number = 5) {
    try {
      // FORCE COMPLETELY DIFFERENT QUESTIONS WITH DIFFERENT APPROACHES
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
        },
        {
          style: "CONCEPTUAL_UNDERSTANDING",
          prompt: "Ask about underlying principles, design philosophy, and conceptual relationships between ideas."
        }
      ];
      
      const randomApproach = approaches[Math.floor(Math.random() * approaches.length)];
      const timestamp = Date.now();
      
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `CRITICAL: You MUST create completely unique questions using the ${randomApproach.style} approach.

${randomApproach.prompt}

NEVER ask these basic questions:
- Anything about comment purposes
- Case sensitivity of tags  
- What tag does what basic function
- Basic definitions

Instead create questions like:
- "When building a webpage structure, which approach would be most effective for..."
- "If a developer needed to solve [scenario], which technique would be best..."
- "What would be the consequence of..."
- "In a situation where [context], how would you..."

Generate ${questionCount} questions in this JSON format:
{
  "questions": [
    {
      "type": "multiple_choice",
      "question": "[UNIQUE ANALYTICAL QUESTION]",
      "options": ["A", "B", "C", "D"],
      "correctAnswer": 0,
      "explanation": "detailed reasoning"
    }
  ]
}`
          },
          {
            role: "user",
            content: `Use approach: ${randomApproach.style}
${randomApproach.prompt}

Create ${questionCount} UNIQUE questions from this content. Make them analytical and scenario-based, NOT basic recall.

Random ID: ${timestamp}${Math.random()}

Content: ${text}`
          }
        ],
        response_format: { type: "json_object" }
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      console.log(`🎯 Quiz generated with approach: ${randomApproach.style}`);
      console.log("Generated questions:", result.questions?.map(q => q.question) || []);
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
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are a career coach. Analyze the resume and provide feedback including strengths, weaknesses, suggestions for improvement, and an overall score out of 10. Respond in JSON format with 'score', 'strengths', 'weaknesses', 'suggestions', and 'clarity' fields."
          },
          {
            role: "user",
            content: `Please analyze this resume:\n\n${resumeContent}`
          }
        ],
        response_format: { type: "json_object" }
      });

      return JSON.parse(response.choices[0].message.content || '{}');
    } catch (error) {
      console.error("Error analyzing resume:", error);
      throw new Error("Failed to analyze resume");
    }
  }

  async performATSCheck(resumeContent: string, jobDescription: string) {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are an ATS (Applicant Tracking System) analyzer. Compare the resume against the job description and provide a match score, matched keywords, missing keywords, and suggestions. Respond in JSON format with 'matchScore' (0-100), 'matchedKeywords', 'missingKeywords', and 'suggestions' fields."
          },
          {
            role: "user",
            content: `Resume:\n${resumeContent}\n\nJob Description:\n${jobDescription}`
          }
        ],
        response_format: { type: "json_object" }
      });

      return JSON.parse(response.choices[0].message.content || '{}');
    } catch (error) {
      console.error("Error performing ATS check:", error);
      throw new Error("Failed to perform ATS check");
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

  async generateChatResponse(message: string, brainType: string, conversationHistory: any[]) {
    try {
      let systemPrompt = "";
      switch (brainType) {
        case "study":
          systemPrompt = "You are a study companion AI. When users provide document content and ask questions, analyze the specific document content they've shared and provide detailed, contextual answers. If they ask for summaries, bullet points, or explanations, base your response directly on the document content provided. Always reference the actual material when answering questions. Be encouraging and educational.";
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
}

export const openaiService = new OpenAIService();
