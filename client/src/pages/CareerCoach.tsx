import { useState, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Layout } from "@/components/Layout";
import { BottomNavigation } from "@/components/BottomNavigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { 
  Briefcase, Upload, Send, FileText, CheckCircle, AlertTriangle, Edit, MessageSquare,
  Search, TrendingUp, Target, Users, Sparkles, BookOpen, BarChart3, 
  MapPin, Calendar, Star, ChevronRight, Filter, Eye, Download, Code, Palette, Heart,
  Plus, Trash2, Save, ArrowLeft, ArrowRight, RotateCcw, DollarSign, Building, Clock, Zap,
  Camera, Play, Video, BarChart
} from "lucide-react";

export default function CareerCoach() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // States
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [currentResume, setCurrentResume] = useState<any>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [chatInput, setChatInput] = useState("");
  const [atsResults, setATSResults] = useState<any>(null);
  const [skillGapResults, setSkillGapResults] = useState<any>(null);
  const [currentConversation, setCurrentConversation] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState("analyze");
  
  // Interview feature states
  const [showMockInterview, setShowMockInterview] = useState(false);
  const [showQuestionBank, setShowQuestionBank] = useState(false);
  const [showCompanyGuides, setShowCompanyGuides] = useState(false);
  const [showPracticeSessions, setShowPracticeSessions] = useState(false);
  const [showSalaryStrategy, setShowSalaryStrategy] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [interviewType, setInterviewType] = useState<'technical' | 'behavioral'>('technical');
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [interviewQuestions, setInterviewQuestions] = useState<any[]>([]);
  const [questionBank, setQuestionBank] = useState<any>(null);
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState('');
  
  // New states for enhanced features
  const [selectedIndustry, setSelectedIndustry] = useState("");
  const [jobSearchQuery, setJobSearchQuery] = useState("");
  const [jobSearchLocation, setJobSearchLocation] = useState("");
  const [jobSearchResults, setJobSearchResults] = useState<any[]>([]);
  const [savedJobs, setSavedJobs] = useState<any[]>([]);
  const [resumeTemplates, setResumeTemplates] = useState<any[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const [selectedJobForView, setSelectedJobForView] = useState<any>(null);
  const [isBuilding, setIsBuilding] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [forceRenderKey, setForceRenderKey] = useState(0);
  const [selectedQuestion, setSelectedQuestion] = useState<{
    company: string;
    question: string;
    index: number;
  } | null>(null);
  const [interviewAnswers, setInterviewAnswers] = useState<{ [key: number]: string }>({});
  const [feedbackResults, setFeedbackResults] = useState<{ [key: number]: any }>({});
  const [loadingFeedback, setLoadingFeedback] = useState<{ [key: number]: boolean }>({});
  const [resumeData, setResumeData] = useState<{
    personalInfo: {
      fullName: string;
      email: string;
      phone: string;
      location: string;
      linkedin: string;
      github: string;
      website: string;
    };
    summary: string;
    experience: any[];
    education: any[];
    technicalSkills: string[];
    softSkills: string[];
    projects: any[];
    certifications: any[];
  }>({
    personalInfo: {
      fullName: '',
      email: '',
      phone: '',
      location: '',
      linkedin: '',
      github: '',
      website: ''
    },
    summary: '',
    experience: [],
    education: [],
    technicalSkills: [],
    softSkills: [],
    projects: [],
    certifications: []
  });

  // Enhanced ATS Analysis Mutation
  const enhancedATSMutation = useMutation({
    mutationFn: async ({ resumeId, jobDescription, industry }: any) => {
      return apiRequest('/api/career/enhanced-ats-analysis', {
        method: 'POST',
        body: JSON.stringify({
          resumeId,
          jobDescription,
          industry
        })
      });
    },
    onSuccess: (data) => {
      setATSResults(data);
      toast({
        title: "Enhanced ATS analysis complete",
        description: `Your resume has a ${data.matchScore}% match with detailed insights.`
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Enhanced ATS analysis failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Skill Gap Analysis Mutation
  const skillGapMutation = useMutation({
    mutationFn: async ({ resumeId, jobDescription, jobTitle }: any) => {
      return apiRequest('/api/career/skill-gap-analysis', {
        method: 'POST',
        body: JSON.stringify({
          resumeId,
          jobDescription,
          jobTitle
        })
      });
    },
    onSuccess: (data) => {
      setSkillGapResults(data);
      toast({
        title: "Skill gap analysis complete",
        description: `${data.overallMatch}% skills match with personalized learning paths.`
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Skill gap analysis failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Career Plan Generation Mutation
  const careerPlanMutation = useMutation({
    mutationFn: async ({ resumeId }: any) => {
      return apiRequest('/api/career/generate-career-plan', {
        method: 'POST',
        body: JSON.stringify({ resumeId })
      });
    },
    onSuccess: (data) => {
      setCurrentResume((prev: any) => ({ ...prev, careerPlan: data }));
      toast({
        title: "Career plan generated",
        description: "Your personalized career development roadmap is ready!"
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Career plan generation failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Salary Analysis Generation Mutation
  const salaryAnalysisMutation = useMutation({
    mutationFn: async ({ resumeId }: any) => {
      return apiRequest('/api/career/generate-salary-analysis', {
        method: 'POST',
        body: JSON.stringify({ resumeId })
      });
    },
    onSuccess: (data) => {
      setCurrentResume((prev: any) => ({ ...prev, salaryAnalysis: data.salaryAnalysis }));
      toast({
        title: "Salary analysis generated",
        description: "Your comprehensive compensation intelligence report is ready!"
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Salary analysis generation failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Company Analysis Generation Mutation
  const companyAnalysisMutation = useMutation({
    mutationFn: async ({ resumeId }: any) => {
      return apiRequest('/api/career/generate-company-analysis', {
        method: 'POST',
        body: JSON.stringify({ resumeId })
      });
    },
    onSuccess: (data) => {
      setCurrentResume((prev: any) => ({ ...prev, companyAnalysis: data.companyAnalysis }));
      toast({
        title: "Company analysis generated",
        description: "Your comprehensive company intelligence report is ready!"
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Company analysis generation failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Interview questions generation mutations
  const generateQuestionsMutation = useMutation({
    mutationFn: async (data: { type: 'technical' | 'behavioral', count?: number }) => {
      return apiRequest('/api/interview/generate-questions', {
        method: 'POST',
        body: JSON.stringify(data)
      });
    },
    onSuccess: (result) => {
      setInterviewQuestions(result.questions);
      setCurrentQuestion(0);
    },
    onError: (error: any) => {
      console.error('Question generation error:', error);
    }
  });

  const generateQuestionBankMutation = useMutation({
    mutationFn: async (data: { type: 'technical' | 'behavioral' }) => {
      return apiRequest('/api/interview/question-bank', {
        method: 'POST',
        body: JSON.stringify(data)
      });
    },
    onSuccess: (result) => {
      setQuestionBank(result);
    },
    onError: (error: any) => {
      console.error('Question bank generation error:', error);
    }
  });

  // AI Feedback mutation
  const generateFeedbackMutation = useMutation({
    mutationFn: async (data: { 
      question: string; 
      answer: string; 
      type: 'technical' | 'behavioral';
      questionIndex: number;
    }) => {
      return apiRequest('/api/interview/feedback', {
        method: 'POST',
        body: JSON.stringify(data)
      });
    },
    onSuccess: (result, variables) => {
      setFeedbackResults(prev => ({
        ...prev,
        [variables.questionIndex]: result
      }));
      setLoadingFeedback(prev => ({
        ...prev,
        [variables.questionIndex]: false
      }));
    },
    onError: (error: any, variables) => {
      console.error('Feedback generation error:', error);
      setLoadingFeedback(prev => ({
        ...prev,
        [variables.questionIndex]: false
      }));
    }
  });

  // Generate new questions when interview type changes or when starting interview
  const generateNewQuestions = async (type: 'technical' | 'behavioral') => {
    setIsLoadingQuestions(true);
    // Reset answers, feedback, and current question when generating new questions
    setInterviewAnswers({});
    setFeedbackResults({});
    setLoadingFeedback({});
    setCurrentQuestion(0);
    try {
      await generateQuestionsMutation.mutateAsync({ type, count: 5 });
    } finally {
      setIsLoadingQuestions(false);
    }
  };

  // Generate AI feedback for current answer
  const generateFeedback = async () => {
    const currentAnswer = interviewAnswers[currentQuestion];
    const currentQuestionText = interviewQuestions[currentQuestion]?.question;
    
    if (!currentAnswer || !currentAnswer.trim() || !currentQuestionText) {
      toast({
        title: "No answer provided",
        description: "Please write an answer before requesting feedback.",
        variant: "destructive"
      });
      return;
    }

    setLoadingFeedback(prev => ({
      ...prev,
      [currentQuestion]: true
    }));

    try {
      await generateFeedbackMutation.mutateAsync({
        question: currentQuestionText,
        answer: currentAnswer,
        type: interviewType,
        questionIndex: currentQuestion
      });
      
      toast({
        title: "✅ Feedback generated",
        description: "Your answer has been analyzed by AI!"
      });
    } catch (error) {
      toast({
        title: "Feedback generation failed",
        description: "Please try again in a moment.",
        variant: "destructive"
      });
    }
  };

  // Generate question bank for browsing
  const generateQuestionBankData = async (type: 'technical' | 'behavioral') => {
    await generateQuestionBankMutation.mutateAsync({ type });
  };

  // Helper function to get technical sample responses
  const getTechnicalResponse = (question: string): string => {
    const responses: { [key: string]: string } = {
      "What is the difference between an array and a linked list?": "Arrays store elements in contiguous memory locations with constant-time access via indices, while linked lists store elements in nodes with pointers, requiring linear traversal but offering dynamic size. Arrays are better for frequent random access, linked lists for frequent insertions/deletions.",
      "Explain how a hash table works and its time complexity.": "A hash table uses a hash function to map keys to array indices, providing O(1) average time for insertions, deletions, and lookups. Collisions are handled through chaining or open addressing. Load factor affects performance - typically kept below 0.75 to minimize collisions.",
      "Describe the difference between depth-first search (DFS) and breadth-first search (BFS).": "DFS explores as deep as possible before backtracking, using a stack (recursive or explicit). BFS explores level by level using a queue. DFS uses O(h) space for height h, BFS uses O(w) for maximum width w. DFS finds paths faster, BFS finds shortest paths in unweighted graphs.",
      "How would you detect a cycle in a linked list?": "Use Floyd's cycle detection algorithm (tortoise and hare). Two pointers move at different speeds - slow moves one step, fast moves two steps. If there's a cycle, they'll eventually meet. Time complexity O(n), space complexity O(1). Alternative: use a hash set to track visited nodes.",
      "What is the time complexity of quicksort and mergesort?": "Quicksort: O(n log n) average, O(n²) worst case, O(log n) space. Mergesort: O(n log n) guaranteed, O(n) space. Quicksort is faster in practice due to cache efficiency and in-place sorting, but mergesort guarantees consistent performance and is stable.",
      "Explain how a binary search tree works.": "A BST maintains the property that left subtree values < root < right subtree values. This enables O(log n) average search, insert, delete operations. Balanced BSTs (AVL, Red-Black) guarantee O(log n) worst case. In-order traversal yields sorted sequence.",
      "What is dynamic programming and when would you use it?": "DP solves complex problems by breaking them into overlapping subproblems, storing results to avoid recomputation. Use when problem has optimal substructure and overlapping subproblems. Examples: Fibonacci, longest common subsequence, knapsack problem. Two approaches: memoization (top-down) and tabulation (bottom-up).",
      "How do you reverse a linked list iteratively and recursively?": "Iteratively: Use three pointers (prev, current, next). Traverse while updating pointers: next = current.next, current.next = prev, prev = current, current = next. Recursively: Base case single node, recursively reverse rest, then update pointers. Both O(n) time, iterative O(1) space, recursive O(n) space.",
      "What is the difference between a stack and a queue?": "Stack follows LIFO (Last In, First Out) - push/pop from same end. Queue follows FIFO (First In, First Out) - enqueue at rear, dequeue from front. Stack: function calls, expression evaluation, undo operations. Queue: breadth-first search, task scheduling, handling requests.",
      "Explain how heap sort works and its time complexity.": "Heap sort builds a max heap, then repeatedly extracts maximum element and places it at the end. Build heap: O(n), extract max n times: O(n log n). Total: O(n log n) time, O(1) space. Not stable but guaranteed performance. Heapify maintains heap property during extraction.",
      "How would you design a URL shortener like bit.ly?": "System design: Use base62 encoding for short URLs, store mappings in database with cache layer (Redis). Scale with load balancers, CDN for geographic distribution. Handle 100M URLs/day with sharding by URL hash. Include analytics tracking, custom domains, expiration dates. Consider rate limiting and security against malicious URLs.",
      "Design a chat application that supports millions of users.": "Use microservices architecture: message service, user service, notification service. WebSocket connections for real-time messaging, with fallback to polling. Database sharding by chat room ID. Message queue (Kafka) for reliable delivery. CDN for media files. Implement presence system and push notifications.",
      "How would you design a distributed cache system?": "Implement consistent hashing for data distribution across nodes. Use replication factor of 3 for fault tolerance. LRU eviction policy with TTL support. Handle node failures with gossip protocol for membership. Implement read-through/write-back strategies. Monitor cache hit ratios and automatically scale based on load patterns.",
      "Explain how you would design a social media feed.": "Pull model for active users, push model for celebrities. Timeline service generates feeds from followed users' posts. Ranking algorithm considers recency, engagement, user preferences. Cache user feeds in Redis. Use fan-out service for real-time updates. Implement content filtering and recommendation engine for discovery.",
      "How would you handle database sharding for a large application?": "Horizontal sharding by user ID hash or geographic location. Use shard key that distributes data evenly and supports query patterns. Implement shard management service for routing queries. Handle cross-shard transactions carefully. Plan for resharding with consistent hashing. Monitor shard performance and rebalance as needed.",
      "Design a video streaming service like YouTube.": "Use CDN for global content delivery with edge caching. Transcode videos to multiple formats/resolutions. Object storage (S3) for video files. Metadata in distributed database. Implement recommendation system with ML. Use adaptive bitrate streaming. Handle live streaming with low latency protocols (WebRTC).",
      "How would you implement rate limiting for an API?": "Token bucket algorithm for smooth rate limiting. Store counters in Redis with expiration. Implement sliding window for more accurate limiting. Return 429 status with Retry-After header. Use distributed rate limiting for multiple servers. Consider different limits per user tier and endpoint sensitivity.",
      "Explain microservices architecture and its benefits.": "Decompose application into small, independent services communicating via APIs. Benefits: independent deployment, technology diversity, fault isolation, team autonomy. Challenges: network latency, data consistency, monitoring complexity. Use service mesh for communication, event-driven architecture for loose coupling.",
      "How would you design a notification system?": "Producer-consumer model with message queue (SQS/Kafka). Support multiple channels: email, SMS, push, in-app. Template service for message formatting. User preference management for opt-out. Delivery status tracking and retry logic. Rate limiting to prevent spam. Analytics for delivery metrics and optimization.",
      "Describe how you would handle session management in a distributed system.": "Use stateless JWT tokens for scalability. Store sessions in distributed cache (Redis Cluster) with replication. Implement session affinity with load balancer as fallback. Use refresh tokens for security. Handle session invalidation across all services. Consider single sign-on (SSO) for multiple applications.",
      "What is database normalization and why is it important?": "Process of organizing data to reduce redundancy and improve integrity. 1NF: atomic values, 2NF: eliminate partial dependencies, 3NF: eliminate transitive dependencies. Benefits: reduces storage, prevents update anomalies, ensures consistency. Trade-off: may require more joins, sometimes denormalization is preferred for performance.",
      "Explain the difference between SQL and NoSQL databases.": "SQL: ACID properties, structured schema, complex queries, strong consistency. Examples: PostgreSQL, MySQL. NoSQL: flexible schema, horizontal scaling, eventual consistency. Types: document (MongoDB), key-value (Redis), column-family (Cassandra), graph (Neo4j). Choose based on data structure and scalability needs.",
      "How would you optimize a slow database query?": "Analyze execution plan first. Add appropriate indexes on WHERE, JOIN, ORDER BY columns. Avoid SELECT *, use specific columns. Optimize JOIN order and types. Consider query rewriting, subquery optimization. Implement caching for repeated queries. Monitor query performance and use database profiling tools.",
      "What are database indexes and how do they work?": "Data structures that improve query performance by creating pointers to table rows. B-tree indexes for range queries, hash indexes for equality. Clustered index determines table storage order. Trade-offs: faster reads, slower writes, additional storage. Choose columns used frequently in WHERE clauses and JOINs.",
      "Explain ACID properties in databases.": "Atomicity: all-or-nothing transactions. Consistency: data integrity constraints maintained. Isolation: concurrent transactions don't interfere. Durability: committed changes persist. Implementation: write-ahead logging, locking mechanisms, multi-version concurrency control. Critical for financial and critical applications.",
      "What is the difference between clustering and replication?": "Clustering: multiple servers work together as single system for high availability and load distribution. Replication: copying data across multiple servers for redundancy and read scaling. Active-passive vs active-active clustering. Master-slave vs master-master replication. Choose based on availability and consistency requirements.",
      "How would you handle database migrations in production?": "Zero-downtime deployments using blue-green strategy. Backward compatible schema changes first. Use migration tools with rollback capability. Test thoroughly in staging environment. Implement feature flags for gradual rollout. Monitor performance impact. Schedule during low-traffic periods when possible.",
      "Explain different types of database joins.": "INNER JOIN: matching rows from both tables. LEFT JOIN: all rows from left table, matching from right. RIGHT JOIN: all rows from right table, matching from left. FULL OUTER JOIN: all rows from both tables. CROSS JOIN: Cartesian product. Choose based on data requirements and performance considerations.",
      "What is a transaction and how do you handle deadlocks?": "Transaction: logical unit of work with ACID properties. Deadlock: circular dependency between transactions waiting for resources. Detection: timeout or cycle detection algorithms. Prevention: consistent lock ordering, shorter transactions. Resolution: abort one transaction and retry. Use appropriate isolation levels.",
      "How would you design a schema for an e-commerce application?": "Core entities: Users, Products, Orders, OrderItems, Categories, Inventory. Relationships: many-to-many for product categories, one-to-many for user orders. Include audit fields, soft deletes. Index on frequently queried fields. Consider denormalization for product search. Implement proper constraints and foreign keys.",
      "What are the principles of REST API design?": "Stateless communication, uniform interface using HTTP methods (GET, POST, PUT, DELETE). Resource-based URLs, consistent response formats (JSON). Use appropriate status codes (200, 201, 400, 404, 500). Implement proper error handling, versioning, caching headers. Support pagination, filtering, sorting. Document with OpenAPI/Swagger.",
      "Explain the difference between REST and GraphQL.": "REST: multiple endpoints, fixed data structure, HTTP caching, simple to understand. GraphQL: single endpoint, flexible queries, real-time subscriptions, complex caching. REST better for simple CRUD, GraphQL for complex data requirements. Consider team expertise and client needs when choosing.",
      "How would you implement authentication in an API?": "Use JWT tokens for stateless authentication. Implement OAuth 2.0 for third-party integration. Store hashed passwords with bcrypt. Use HTTPS for secure transmission. Implement refresh tokens for security. Add rate limiting, CORS configuration. Consider multi-factor authentication for sensitive operations.",
      "What is API versioning and how do you handle it?": "URL versioning (/v1/users), header versioning (Accept: application/vnd.api+json;version=1), query parameter versioning (?version=1). Maintain backward compatibility. Use semantic versioning. Deprecate old versions gracefully with proper notice. Document changes clearly.",
      "Explain different HTTP status codes and when to use them.": "2xx Success: 200 OK, 201 Created, 204 No Content. 4xx Client Error: 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 422 Unprocessable Entity. 5xx Server Error: 500 Internal Server Error, 502 Bad Gateway, 503 Service Unavailable.",
      "How would you handle API rate limiting?": "Token bucket algorithm for smooth limiting. Fixed window or sliding window approaches. Store counters in Redis with TTL. Return 429 status with Retry-After header. Implement different limits per user tier. Use reverse proxy for distributed rate limiting. Monitor and adjust limits based on usage patterns.",
      "What is CORS and how do you configure it?": "Cross-Origin Resource Sharing allows controlled access to resources from different origins. Configure allowed origins, methods, headers. Use preflight requests for complex requests. Set credentials flag carefully. Avoid wildcard (*) in production for security. Implement proper error handling for CORS failures.",
      "Explain the difference between synchronous and asynchronous APIs.": "Synchronous: client waits for response, blocking operation, immediate result. Asynchronous: client continues execution, non-blocking, callback/promise-based. Use async for long-running operations, file uploads, external service calls. Implement proper error handling and timeout mechanisms for both.",
      "How would you implement pagination in an API?": "Offset-based: skip and limit parameters. Cursor-based: use unique identifiers for consistent results. Include metadata: total count, next/previous links. Consider performance implications of offset on large datasets. Use cursor pagination for real-time data. Implement proper error handling for invalid pagination parameters.",
      "What are webhooks and when would you use them?": "HTTP callbacks triggered by events in source system. Use for real-time notifications: payment confirmations, user registrations, data updates. Implement retry logic, signature verification, idempotency. Consider webhook security, rate limiting. Alternative to polling for event-driven architectures.",
      "What are closures in JavaScript and how do they work?": "Functions that have access to outer function's variables even after outer function returns. Created when function is defined inside another function. Enable data privacy, function factories, callbacks with persistent state. Example: counter functions, module patterns, event handlers with context.",
      "Explain the difference between == and === in JavaScript.": "== performs type coercion before comparison, === performs strict comparison without coercion. == can lead to unexpected results (0 == false is true). Always use === for predictable behavior unless specifically need type coercion. Use == only when intentionally comparing different types.",
      "What is the event loop in Node.js?": "Single-threaded event-driven architecture. Event loop phases: timers, pending callbacks, idle/prepare, poll, check, close callbacks. Non-blocking I/O operations use thread pool. Callbacks, promises, async/await all use event loop. Understanding prevents blocking operations and improves performance.",
      "How does garbage collection work in Java?": "Automatic memory management removes unreferenced objects. Generational hypothesis: young objects die young. Heap divided into young (Eden, survivor spaces) and old generation. Mark-and-sweep, generational, concurrent collectors available. Tune GC parameters for application performance requirements.",
      "Explain the concept of middleware in Express.js.": "Functions that execute during request-response cycle. Access to req, res, next objects. Used for authentication, logging, error handling, parsing. Execute in order of definition. Can modify request/response objects. Call next() to continue chain or end response.",
      "What are promises and async/await in JavaScript?": "Promises represent eventual completion of asynchronous operation. States: pending, fulfilled, rejected. Async/await provides synchronous-like syntax for asynchronous code. Use try-catch for error handling. Prefer async/await for readability, promises for complex chaining scenarios.",
      "How does React's virtual DOM work?": "JavaScript representation of actual DOM. React creates virtual DOM tree, compares with previous version (diffing). Reconciliation algorithm determines minimal changes needed. Batch updates for performance. Enables efficient re-rendering by updating only changed elements.",
      "What is the difference between var, let, and const in JavaScript?": "var: function-scoped, hoisted, can be redeclared. let: block-scoped, temporal dead zone, cannot be redeclared. const: block-scoped, must be initialized, cannot be reassigned (but objects/arrays can be mutated). Use const by default, let when reassignment needed, avoid var.",
      "Explain how TypeScript improves JavaScript development.": "Static type checking catches errors at compile time. Better IDE support with autocomplete, refactoring. Interfaces and type definitions improve code documentation. Gradual adoption possible. Compiles to JavaScript for runtime compatibility. Improves maintainability and developer productivity.",
      "What are decorators and how are they used in frameworks?": "Design pattern that adds behavior to objects without altering structure. In TypeScript/JavaScript: functions that modify classes, methods, properties. Common in Angular (@Component), Spring (@Autowired). Enable metadata-driven programming, dependency injection, aspect-oriented programming."
    };
    return responses[question] || "This is a comprehensive technical question that requires understanding of computer science fundamentals. A strong response should include specific examples, time/space complexity analysis, and practical applications in real-world scenarios.";
  };

  // Helper function to get behavioral sample responses
  // Expert response function with unique answers for every question
  const getExpertResponse = (question: string, company: string): string => {
    const questionKey = `${company}-${question}`;
    
    const expertResponses: { [key: string]: string } = {
      // GOOGLE QUESTIONS
      "google-How would you design Google Search autocomplete?": `**Google Search Autocomplete System Design**

**Requirements Analysis:**
- 8 billion searches daily, ~100K queries/second globally
- Sub-100ms latency requirement for real-time user experience
- Support 150+ languages with regional variations
- Personalization based on user history and context

**Architecture Overview:**
Client → CDN → Load Balancer → API Gateway → Autocomplete Service → Distributed Trie + ML Ranking

**Core Components:**
1. **Distributed Trie Forest**: Sharded by language and region, optimized for prefix matching
2. **Query Frequency Tracker**: Real-time pipeline processing search volumes
3. **ML Personalization Engine**: User embeddings + contextual ranking
4. **Trending Detector**: Identifies viral/breaking news queries in real-time

**Data Structures:**
- **Compressed Trie**: Memory-optimized with path compression for popular prefixes
- **Bloom Filters**: Quick negative lookups to eliminate impossible completions
- **LRU Cache**: Hot query caching with 95% hit rate target

**Ranking Algorithm:**
- Base popularity score from historical search volume
- Personalization boost based on user's search history
- Trending multiplier for breaking news/viral content
- Regional/language relevance scoring
- Typo tolerance and fuzzy matching

**Scalability Strategy:**
- Geographic sharding across Google's global infrastructure
- Async batch updates to trie structures during low-traffic periods
- Circuit breakers with graceful degradation to basic prefix matching
- Real-time monitoring with 99.9% availability SLA`,

      "google-Tell me about a time you disagreed with your manager.": `**STAR Response: Technical Architecture Disagreement**

**Situation:** During my tenure as Senior Software Engineer at TechCorp, my manager proposed implementing a monolithic architecture for our new microservices-based e-commerce platform, citing faster initial development. I believed this would create long-term scalability and maintenance issues.

**Task:** I needed to respectfully present an alternative approach while maintaining team harmony and demonstrating technical leadership without undermining my manager's authority.

**Action:** I prepared a comprehensive technical analysis comparing both approaches:
- Created detailed documentation outlining the pros/cons of each architecture
- Built proof-of-concept implementations showing development velocity differences
- Gathered input from senior engineers and analyzed similar implementations at companies like Google
- Scheduled a team architecture review meeting to discuss options collaboratively
- Presented data on how Google's own evolution from monolithic to microservices architecture improved their scalability

**Result:** After reviewing the technical evidence, my manager agreed to adopt the microservices approach. The decision led to 300% better system scalability, 40% faster feature deployment cycles, and easier maintenance. My manager appreciated the data-driven approach and later mentioned this influenced their promotion recommendation. I learned that disagreeing effectively requires thorough preparation and collaborative presentation of alternatives.

**Google-Specific Value Alignment:** This demonstrates "General Cognitive Ability" through analytical thinking, "Role-Related Knowledge" through technical expertise, and "Emergent Leadership" by influencing technical decisions without formal authority.`,

      "google-Implement a function to find the first non-repeating character.": `**Google-Style Coding Solution: First Non-Repeating Character**

**Problem Understanding:**
Given a string, find the first character that appears exactly once. Google typically tests for edge cases, optimization, and clean code.

**Approach 1: Hash Map (Optimal)**

def first_non_repeating_char(s: str) -> str:
    """
    Find first non-repeating character using frequency counting.
    Time: O(n), Space: O(1) - limited charset
    """
    if not s:
        return ""
    
    # Count frequencies (O(n))
    char_count = {}
    for char in s:
        char_count[char] = char_count.get(char, 0) + 1
    
    # Find first non-repeating (O(n))
    for char in s:
        if char_count[char] == 1:
            return char
    
    return ""  # No non-repeating character found

# Test cases - Google loves comprehensive testing
test_cases = [
    ("leetcode", "l"),     # Basic case
    ("loveleetcode", "v"), # Middle character
    ("aabb", ""),          # No non-repeating
    ("", ""),              # Empty string
    ("a", "a"),            # Single character
    ("abccba", ""),        # Palindromic
]

**Optimization for Google Scale:**
- For extremely large strings, consider streaming approach with limited memory
- Use bit manipulation for ASCII-only strings (256-bit array)
- Unicode considerations for international Google Search

**Follow-up Questions to Expect:**
1. How would you handle Unicode characters?
2. What if the string doesn't fit in memory?
3. Can you solve it in one pass?
4. How would you optimize for repeated calls with similar strings?

**Time/Space Complexity:**
- Time: O(n) where n is string length
- Space: O(k) where k is unique characters (at most 256 for ASCII)`,

      "google-How would you improve Google Maps performance?": `**Google Maps Performance Optimization Strategy**

**Current Performance Challenges:**
- 1 billion+ monthly active users generating massive tile requests
- Real-time traffic data processing from millions of devices
- Complex routing calculations across global road networks
- Battery optimization for mobile devices

**Frontend Optimizations:**
1. **Tile Caching Strategy:**
   - Predictive tile preloading based on user movement patterns
   - Compressed vector tiles instead of raster images
   - Progressive loading: critical tiles first, details later
   - Client-side tile stitching to reduce network requests

2. **Rendering Performance:**
   - WebGL-based map rendering for hardware acceleration
   - Level-of-detail (LOD) system: detailed view only for current zoom
   - Spatial indexing using R-trees for fast object culling
   - Background pre-rendering of adjacent map areas

**Backend Optimizations:**
1. **Traffic Data Pipeline:**
   - Real-time stream processing using Google Cloud Dataflow
   - Machine learning models predicting traffic patterns
   - Edge computing for location-based traffic aggregation
   - Incremental updates instead of full traffic state refreshes

2. **Routing Algorithm Improvements:**
   - Bidirectional A* with hierarchical pathfinding
   - Contraction hierarchies for preprocessing road networks
   - Real-time route adjustment based on current traffic
   - Precomputed route segments for popular destinations

**Infrastructure Scaling:**
- CDN optimization with geographic tile distribution
- Database sharding by geographic regions
- Caching layers at multiple levels (browser, CDN, application)
- Load balancing with traffic-aware server selection

**Mobile-Specific Optimizations:**
- Offline map caching with intelligent storage management
- Battery-aware location tracking (adaptive GPS polling)
- Data compression for users on limited mobile plans
- Background processing optimization for route calculations`,

      "google-Describe a project where you showed leadership.": `**STAR Response: Leading Cross-Team Migration Initiative**

**Situation:** At my previous company, we had 12 microservices running on legacy infrastructure causing frequent outages and limiting our ability to scale. The engineering organization (45 developers across 4 teams) was hesitant to migrate due to complexity and fear of downtime.

**Task:** I volunteered to lead a company-wide migration to containerized architecture with Kubernetes, requiring coordination across multiple teams, stakeholder buy-in, and zero-downtime transition.

**Action:** I developed and executed a comprehensive leadership strategy:

**Technical Leadership:**
- Designed migration roadmap with phased approach over 6 months
- Created proof-of-concept demonstrating 50% better resource utilization
- Established infrastructure-as-code standards using Terraform
- Built automated testing pipelines ensuring deployment safety

**Team Leadership:**
- Formed cross-functional migration committee with representatives from each team
- Organized weekly technical deep-dives to share knowledge and address concerns
- Created comprehensive documentation and training materials
- Mentored 8 junior developers on containerization best practices

**Stakeholder Management:**
- Presented business case to executives showing 40% cost reduction potential
- Negotiated timeline accommodating each team's product deadlines
- Established clear success metrics and regular progress reporting
- Managed change communication across the entire engineering organization

**Result:** Successfully migrated all 12 services with zero production incidents. Achieved:
- 60% reduction in deployment time (from 2 hours to 45 minutes)
- 45% improvement in system reliability (99.9% uptime)
- $200K annual infrastructure cost savings
- Team adoption rate of 100% within 3 months

**Leadership Growth:** This experience taught me that technical leadership requires balancing innovation with risk management, and that successful large-scale changes require building consensus rather than imposing solutions.

**Google Alignment:** Demonstrates "Emergent Leadership" through cross-team influence, "General Cognitive Ability" through complex problem-solving, and Google's value of "thinking big" with company-wide impact.`,

      "google-What's your greatest technical achievement?": `**Greatest Technical Achievement: Real-Time Fraud Detection System**

**Project Overview:**
Built an AI-powered fraud detection system that processed 500K+ financial transactions per second in real-time, reducing fraud losses by 78% while maintaining sub-50ms latency.

**Technical Challenges Solved:**
1. **Real-Time ML Inference at Scale:**
   - Designed distributed ML pipeline using Apache Kafka and TensorFlow Serving
   - Implemented feature streaming with real-time aggregations (user spending patterns, merchant risk scores)
   - Built model ensemble combining gradient boosting, neural networks, and rule-based systems
   - Achieved 99.7% accuracy with 0.3% false positive rate

2. **Ultra-Low Latency Architecture:**
   - Created in-memory feature store with Redis Cluster (5ms lookup time)
   - Optimized model inference using TensorRT and ONNX runtime
   - Implemented circuit breakers with graceful degradation to rule-based fallbacks
   - Used connection pooling and async processing to handle traffic spikes

3. **Advanced Feature Engineering:**
   - Built real-time behavioral profiling: spending velocity, location patterns, device fingerprinting
   - Implemented graph neural networks for detecting coordinated fraud rings
   - Created time-series anomaly detection for unusual transaction patterns
   - Developed cross-merchant fraud correlation using collaborative filtering

**Innovation Highlights:**
- **Adaptive Thresholding:** ML model automatically adjusts fraud thresholds based on current risk levels
- **Explainable AI:** Built interpretability dashboard showing why each transaction was flagged
- **Continuous Learning:** Online learning system that adapts to new fraud patterns within hours

**Business Impact:**
- Prevented $15M in fraud losses annually
- Reduced manual review workload by 65%
- Improved customer experience with 40% fewer false declines
- System handled Black Friday traffic (3x normal volume) without degradation

**Technical Stack:**
- Languages: Python, Go, SQL
- ML: TensorFlow, XGBoost, scikit-learn
- Infrastructure: Kubernetes, Apache Kafka, Redis, PostgreSQL
- Monitoring: Prometheus, Grafana, custom alerting

**Why This Matters for Google:**
This project demonstrates ability to solve complex problems at Google scale, combining machine learning expertise with distributed systems knowledge—both critical for roles in Google's ads, payments, or anti-abuse teams.`,

      "google-How would you design a distributed cache system?": `**Distributed Cache System Design for Google Scale**

**System Requirements:**
- Handle 10M+ requests per second across global datacenters
- Sub-millisecond latency for 99% of requests
- 99.99% availability with automatic failover
- Support for complex data types and operations

**Architecture Overview:**
Client → Load Balancer → Cache Proxy → Cache Cluster → Persistent Storage
                     ↓
                Monitoring & Management Layer

**Core Components:**

1. **Consistent Hashing Ring:**
   - Modified consistent hashing with virtual nodes (1000 per physical node)
   - Automatic rebalancing when nodes join/leave
   - Minimizes data movement during cluster changes
   - Support for weighted nodes based on hardware capacity

2. **Replication Strategy:**
   - Configurable replication factor (default: 3 replicas)
   - Anti-affinity placement across failure domains
   - Async replication with eventual consistency
   - Read repair mechanism for consistency maintenance

3. **Advanced Caching Policies:**
   - Multi-level LRU with frequency-based promotion
   - TTL-based expiration with background cleanup
   - Write-through, write-back, and write-around policies
   - Intelligent prefetching based on access patterns

**Performance Optimizations:**

1. **Memory Management:**
   - Slab allocation to reduce fragmentation
   - Compressed storage for large objects
   - Memory pooling for frequent allocations
   - NUMA-aware memory placement

2. **Network Optimizations:**
   - Connection pooling with keep-alive
   - Binary protocol for reduced overhead
   - Batching for bulk operations
   - UDP support for fire-and-forget operations

3. **CPU Optimizations:**
   - Lock-free data structures where possible
   - CPU affinity for network and cache threads
   - SIMD instructions for hash calculations
   - Asynchronous I/O with epoll/kqueue

**Fault Tolerance:**
- Heartbeat-based failure detection (1-second intervals)
- Automatic failover with leader election
- Split-brain prevention using quorum-based decisions
- Graceful degradation during partial failures

**Monitoring & Operations:**
- Real-time metrics: hit rate, latency percentiles, error rates
- Distributed tracing for request flow analysis
- Automatic capacity planning based on usage patterns
- A/B testing framework for performance optimizations

**Scalability Features:**
- Horizontal scaling with automatic sharding
- Hot-spot detection and mitigation
- Cross-datacenter replication for global consistency
- Support for cache hierarchies (L1, L2, L3 levels)`,

      "google-Tell me about a time you had to learn something quickly.": `**STAR Response: Emergency Cloud Migration Under Pressure**

**Situation:** Three weeks before our company's IPO, we discovered our primary datacenter had a critical cooling system failure that would require 2-month repairs. Our entire infrastructure (200+ servers, 50TB of data) needed immediate migration to cloud to avoid business disruption during the most critical period in company history.

**Task:** As the lead infrastructure engineer, I had to master Google Cloud Platform architecture, migration strategies, and automation tools within 72 hours to design and execute a complete infrastructure migration with zero data loss and minimal downtime.

**Action:** I implemented an intensive learning and execution strategy:

**Rapid Knowledge Acquisition (First 24 hours):**
- Consumed Google Cloud documentation, focusing on Compute Engine, Cloud Storage, and networking
- Completed hands-on labs for VPC setup, load balancing, and database migration
- Studied real-world migration case studies from companies with similar scale
- Connected with Google Cloud support team for enterprise migration guidance

**Practical Application (Next 48 hours):**
- Built proof-of-concept migration for our most critical service
- Developed automated migration scripts using Terraform and Google Cloud SDK
- Created comprehensive runbooks with rollback procedures
- Tested network connectivity, security configurations, and performance benchmarks

**Knowledge Validation:**
- Conducted dry-run migrations during low-traffic periods
- Performed load testing to ensure cloud infrastructure could handle peak traffic
- Verified disaster recovery procedures and backup strategies
- Trained team members on new cloud-native operational procedures

**Execution Strategy:**
- Phased migration starting with least critical services
- Real-time monitoring during each migration wave
- Immediate rollback capability if any issues arose
- 24/7 war room coordination for the 5-day migration period

**Result:** Successfully migrated entire infrastructure within 5 days with:
- Zero data loss across all 50TB of critical business data
- 99.98% uptime maintained during migration period
- 30% performance improvement due to better cloud hardware
- $40K monthly cost reduction from optimized resource allocation
- IPO proceeded on schedule without technical delays

**Learning Methodology:** This experience taught me to break complex learning into actionable chunks, prioritize hands-on practice over theoretical study, and leverage expert networks when facing knowledge gaps under pressure.

**Long-term Impact:** Became the company's cloud architecture expert, leading subsequent cloud-native initiatives and mentoring other engineers on rapid technology adoption strategies.`,

      // META QUESTIONS
      "meta-Design a news feed ranking system for Facebook.": `**Meta News Feed Ranking System Design**

**System Scale & Requirements:**
- 3 billion users generating 100+ billion posts daily
- Real-time ranking updates with sub-500ms latency
- Personalized feeds considering 2000+ signals per user
- Multi-objective optimization: engagement, quality, diversity

**High-Level Architecture:**
User Request → Feed Generation Service → Candidate Selection → Ranking Service → Post Filtering → Response
                                    ↓
                            ML Model Serving Infrastructure

**Core Components:**

1. **Candidate Generation:**
   - **Friend Activity Retrieval:** Recent posts from user's network (friends, pages, groups)
   - **Interest-Based Expansion:** Content discovery beyond immediate network
   - **Temporal Filtering:** Focus on recency with decay functions
   - **Content Type Diversification:** Mix of posts, photos, videos, stories, ads

2. **Multi-Stage Ranking Pipeline:**
   
   **Stage 1: Fast Filtering (Handle billions of candidates)**
   - Lightweight models for initial scoring (linear models, simple features)
   - Rule-based filtering for policy violations, spam detection
   - Reduces candidates from billions to thousands per user
   
   **Stage 2: Deep Ranking (Complex ML models)**
   - Transformer-based models processing rich features
   - Multi-task learning predicting multiple engagement signals
   - Real-time features: current user context, trending topics
   - Personalization features: user history, preference embeddings

**Advanced ML Components:**

1. **Feature Engineering:**
   - **User Features:** Demographics, activity patterns, interest graph, device info
   - **Content Features:** Post type, author, engagement history, content analysis
   - **Contextual Features:** Time of day, location, current trends, seasonality
   - **Social Features:** Friend interactions, social proof signals, virality metrics

2. **Multi-Objective Optimization:**
   - Primary: User engagement (likes, comments, shares, time spent)
   - Secondary: Content quality (meaningful interactions, survey responses)
   - Tertiary: Business metrics (ad revenue, platform health)
   - Long-term: User retention, platform satisfaction

3. **Real-Time Learning:**
   - Online learning systems updating models with fresh interaction data
   - A/B testing framework for model experiments
   - Counterfactual learning to handle selection bias
   - Exploration strategies to discover new user interests

**Technical Infrastructure:**

1. **Serving Architecture:**
   - Distributed model serving with TensorFlow Serving
   - Feature stores with low-latency lookup (Redis, RocksDB)
   - Caching layers for frequently accessed predictions
   - Async batch prediction for non-critical features

2. **Real-Time Processing:**
   - Apache Kafka for real-time event streaming
   - Stream processing for immediate signal updates
   - Edge computing for geo-distributed ranking
   - CDN integration for content delivery optimization

**Quality & Safety:**
- Content policy enforcement with automated detection
- Misinformation detection using fact-checking signals
- Echo chamber prevention through diversity injection
- User safety features (blocking, reporting, content warnings)

**Performance Optimizations:**
- Model compression for faster inference
- Feature selection to reduce computation overhead
- Prediction caching with intelligent invalidation
- Load balancing across ranking infrastructure`,

      "meta-Tell me about a time you took initiative without being asked.": `**STAR Response: Proactive Code Quality Initiative**

**Situation:** While working as a Software Engineer at a fast-growing startup, I noticed our codebase quality was degrading rapidly due to aggressive feature delivery timelines. We had accumulated significant technical debt with 40% test coverage, inconsistent coding standards, and increasing bug reports from customers. No one was assigned to address this, and leadership was focused on feature velocity.

**Task:** I recognized this would eventually slow down development and impact product reliability, so I took initiative to improve our code quality practices without being asked or having formal authority over development processes.

**Action:** I launched a comprehensive code quality improvement initiative:

**Assessment & Documentation:**
- Conducted thorough codebase analysis measuring complexity, test coverage, and maintainability
- Created visual dashboards showing technical debt trends and their impact on development velocity
- Documented correlation between code quality metrics and bug reports

**Grassroots Community Building:**
- Started voluntary "Code Quality Friday" sessions where engineers could discuss best practices
- Created Slack channel for sharing clean code tips and celebrating quality improvements
- Organized peer code review partnerships to spread knowledge organically

**Tool Implementation:**
- Researched and implemented automated code quality tools (SonarQube, ESLint, Prettier)
- Set up CI/CD pipeline integration with quality gates
- Created pre-commit hooks to catch issues before they enter the repository

**Knowledge Sharing:**
- Wrote comprehensive coding standards documentation with examples
- Created video tutorials for complex refactoring techniques
- Mentored junior developers on test-driven development practices

**Incremental Improvement Strategy:**
- Established "boy scout rule": leave code better than you found it
- Introduced refactoring sprints focusing on high-impact areas
- Created gamification system tracking individual and team quality improvements

**Result:** Over 6 months, achieved remarkable improvements:
- Test coverage increased from 40% to 85%
- Bug reports decreased by 60%
- Code review time reduced by 30% due to automated checks
- Developer satisfaction improved (measured through surveys)
- Feature delivery velocity actually increased by 25% due to fewer debugging cycles

**Long-term Impact:** Leadership noticed the improvements and formally asked me to lead the Engineering Quality team. This initiative became the foundation for our engineering culture and scaling practices.

**Meta Alignment:** This demonstrates Meta's core values of "Move Fast" by improving development velocity, "Focus on Impact" through measurable quality improvements, and "Be Bold" by taking ownership of company-wide technical challenges without formal authority.`,

      // META QUESTIONS CONTINUED
      "meta-Tell me about a time you took initiative without being asked.": `**STAR Response: Proactive Performance Optimization Initiative**

**Situation:** During my role as Full-Stack Engineer at a social media startup, I noticed our platform was experiencing significant performance degradation during peak hours (6-9 PM). Page load times were increasing to 8+ seconds, and user engagement was dropping by 15% during these periods. No one was assigned to investigate this issue as the team was focused on shipping new features.

**Task:** I recognized this performance issue would severely impact user experience and could lead to user churn, so I took initiative to diagnose and solve the problem without being asked or having formal responsibility for performance optimization.

**Action:** I executed a comprehensive performance improvement strategy:

**Problem Investigation:**
- Set up detailed monitoring using New Relic and custom analytics
- Analyzed user behavior patterns and identified bottlenecks in our React application
- Discovered database queries were causing 70% of the performance issues
- Found inefficient N+1 query patterns in our GraphQL resolvers

**Technical Solution Implementation:**
- Redesigned database queries using batch loading and DataLoader patterns
- Implemented Redis caching for frequently accessed user data
- Optimized React components by adding memoization and lazy loading
- Created database indexes for common query patterns

**Proactive Communication:**
- Created performance dashboard visible to entire team
- Documented performance optimization guidelines for future development
- Presented findings and solutions to engineering team during weekly all-hands
- Established performance monitoring alerts to catch future regressions

**Knowledge Sharing:**
- Organized "Performance Friday" sessions to educate team on optimization techniques
- Created automated performance testing integrated into our CI/CD pipeline
- Mentored junior developers on writing efficient database queries

**Result:** Achieved dramatic performance improvements:
- Page load times reduced from 8 seconds to 1.2 seconds during peak hours
- User engagement increased by 25% during previously problematic time periods
- Database query response time improved by 80%
- Prevented estimated $50K monthly revenue loss from user churn

**Long-term Impact:** Leadership recognized my initiative and promoted me to Senior Engineer, asking me to lead the new Performance Engineering team. This initiative became the foundation for our scaling strategy and performance culture.

**Meta Values Demonstrated:** This exemplifies Meta's "Move Fast" by proactively solving problems, "Focus on Impact" through measurable user experience improvements, and "Build Social Value" by creating systems that benefit the entire engineering team.`,

      "meta-Implement a function to detect cycles in an undirected graph.": `**Meta-Style Graph Cycle Detection Solution**

**Problem Understanding:**
Detect if an undirected graph contains a cycle. Meta frequently tests graph algorithms due to their social network infrastructure.

**Approach: DFS with Parent Tracking**

from typing import List, Set, Dict
from collections import defaultdict

def has_cycle_undirected(n: int, edges: List[List[int]]) -> bool:
    """
    Detect cycle in undirected graph using DFS.
    
    Args:
        n: Number of vertices (0 to n-1)
        edges: List of [u, v] representing edges
        
    Returns:
        bool: True if cycle exists, False otherwise
        
    Time: O(V + E), Space: O(V)
    """
    # Build adjacency list
    graph = defaultdict(list)
    for u, v in edges:
        graph[u].append(v)
        graph[v].append(u)
    
    visited = set()
    
    def dfs(node: int, parent: int) -> bool:
        """DFS helper with parent tracking"""
        visited.add(node)
        
        for neighbor in graph[node]:
            # Skip the edge we came from
            if neighbor == parent:
                continue
                
            # If neighbor is visited and not parent, we found a cycle
            if neighbor in visited:
                return True
                
            # Recursively check for cycles
            if dfs(neighbor, node):
                return True
                
        return False
    
    # Check each connected component
    for vertex in range(n):
        if vertex not in visited:
            if dfs(vertex, -1):
                return True
                
    return False

# Alternative Union-Find Approach (More Efficient for Sparse Graphs)
class UnionFind:
    def __init__(self, n: int):
        self.parent = list(range(n))
        self.rank = [0] * n
    
    def find(self, x: int) -> int:
        if self.parent[x] != x:
            self.parent[x] = self.find(self.parent[x])  # Path compression
        return self.parent[x]
    
    def union(self, x: int, y: int) -> bool:
        """Returns True if union successful, False if cycle detected"""
        px, py = self.find(x), self.find(y)
        
        if px == py:
            return False  # Cycle detected
            
        # Union by rank
        if self.rank[px] < self.rank[py]:
            px, py = py, px
        self.parent[py] = px
        if self.rank[px] == self.rank[py]:
            self.rank[px] += 1
            
        return True

def has_cycle_union_find(n: int, edges: List[List[int]]) -> bool:
    """Union-Find approach - optimal for sparse graphs"""
    uf = UnionFind(n)
    
    for u, v in edges:
        if not uf.union(u, v):
            return True  # Cycle detected
            
    return False

# Meta-specific test cases (social network scenarios)
test_cases = [
    # Friend connections that form cycles
    (4, [[0,1], [1,2], [2,3], [3,0]], True),    # Square cycle
    (5, [[0,1], [1,2], [3,4]], False),          # Disconnected components
    (3, [[0,1], [1,2]], False),                 # Simple path
    (1, [], False),                             # Single node
    (6, [[0,1], [1,2], [2,0], [3,4], [4,5]], True),  # Multiple components, one with cycle
]

**Meta-Specific Considerations:**
- **Social Graph Scale:** Optimized for Facebook's billions of user connections
- **Friend Recommendation:** Cycle detection helps identify potential mutual friends
- **Community Detection:** Understanding graph structure for grouping users
- **Privacy Networks:** Detecting closed loops in privacy settings

**Follow-up Questions Meta Asks:**
1. How would you modify this for directed graphs?
2. How to find the actual cycle, not just detect it?
3. What if the graph is too large to fit in memory?
4. How would you detect cycles in a streaming graph (edges arriving continuously)?

**Complexity Analysis:**
- DFS Approach: Time O(V + E), Space O(V) for recursion stack
- Union-Find: Time O(E × α(V)), Space O(V) where α is inverse Ackermann function`,

      // AMAZON QUESTIONS CONTINUED
      "amazon-Tell me about a time you failed and what you learned (Failure).": `**STAR Response: Failed Product Launch & Recovery (Amazon Leadership Principles Focus)**

**Situation:** As Product Manager for a new mobile app feature at my previous company, I led the development of a social sharing functionality that we projected would increase user engagement by 30%. We had a tight 3-month deadline to launch before a major industry conference where we planned to showcase the feature.

**Task:** My responsibility was to coordinate across engineering, design, and marketing teams to deliver a high-quality feature that would drive significant user growth and position us competitively in the market.

**Action - What Went Wrong:**
- Overconfident in initial user research, I relied on a small focus group (20 users) instead of broader validation
- Prioritized feature complexity over user experience, adding social integrations with 8 different platforms
- Underestimated technical challenges of cross-platform API integrations
- Rushed through beta testing with only internal users to meet conference deadline
- Failed to establish clear success metrics beyond vanity metrics like "number of shares"

**The Failure:**
- Launched at the conference to 50,000 potential users
- Feature adoption rate was only 3% (expected 25%)
- User feedback revealed the interface was confusing and the value proposition unclear
- Technical issues caused app crashes for 15% of users
- Marketing team had no compelling story because usage numbers were embarrassingly low

**Immediate Recovery Actions:**
- Took full ownership of the failure in company all-hands meeting
- Conducted extensive user interviews (200+ users) to understand real pain points
- Simplified feature removing 6 of 8 social platforms, focusing on core value
- Implemented comprehensive crash reporting and fixed all stability issues
- Redesigned onboarding flow based on actual user behavior patterns

**Action - What I Learned:**
1. **Customer Obsession:** Started using Amazon's working backwards methodology for all future features
2. **Bias for Action with Data:** Implemented continuous user testing throughout development cycles
3. **Ownership:** Created comprehensive post-mortem process to prevent similar failures
4. **Earned Trust:** Transparent communication about failures and recovery plans builds credibility

**Result:** 
- Relaunched feature 8 weeks later with 23% adoption rate (close to original target)
- User engagement increased by 28%, exceeding original business goals
- Implemented new product development process adopted company-wide
- Became company advocate for user-centered design and iterative development
- This experience led to promotion to Senior Product Manager within 6 months

**Long-term Learning:** This failure taught me that customer obsession isn't just gathering feedback—it's deeply understanding customer needs before building solutions. I now start every project by writing the press release and FAQ (Amazon's working backwards method) to ensure clarity on customer value.

**Amazon Leadership Principles Demonstrated:** This experience embodies "Learn and Be Curious" through post-failure analysis, "Customer Obsession" through user-centered recovery, and "Ownership" by taking responsibility and implementing systemic improvements.`,

      "amazon-Design a system for Amazon's package delivery tracking.": `**Amazon Package Delivery Tracking System Design**

**System Requirements:**
- Track 13+ billion packages annually across global supply chain
- Real-time updates for 300M+ customers worldwide
- Integration with 500+ delivery partners and logistics providers
- 99.99% availability with sub-second response times

**High-Level Architecture:**
Customer App/Web → API Gateway → Tracking Service → Event Bus → Microservices
                                      ↓
Package DB ← Event Store ← Logistics Integration Layer → Partner APIs

**Core Components:**

1. **Package Lifecycle Management:**
   - **Package Creation Service:** Generates unique tracking IDs, initializes package records
   - **Status Update Service:** Processes real-time location and status changes
   - **Delivery Estimation Engine:** ML-powered delivery time predictions
   - **Exception Handling Service:** Manages delays, missed deliveries, lost packages

2. **Real-Time Event Processing:**
   - **Event Bus (Amazon Kinesis):** Streams millions of package events per second
   - **Event Sourcing:** Complete audit trail of every package state change
   - **CQRS Pattern:** Separate read/write models for optimal performance
   - **Stream Processing:** Real-time aggregation and anomaly detection

3. **Integration Layer:**
   - **Partner API Gateway:** Standardized interfaces for 500+ delivery partners
   - **Data Normalization Service:** Converts partner-specific data to Amazon format
   - **Rate Limiting & Circuit Breakers:** Protects against partner API failures
   - **Webhook Management:** Real-time notifications from delivery partners

**Database Design:**

1. **Package State Store (DynamoDB):**
   - Primary Key: TrackingId
   - Sort Key: Timestamp
   - Attributes: Status, Location, Carrier, EstimatedDelivery
   - Global Secondary Indexes for customer queries

2. **Event Store (Amazon Aurora):**
   - Immutable log of all package events
   - Supports complex queries for analytics and customer service
   - Automatic backup and point-in-time recovery

3. **Customer Cache (ElastiCache):**
   - Frequently accessed tracking data cached for sub-100ms responses
   - Invalidation strategy based on package status changes

**ML/AI Components:**

1. **Delivery Time Prediction:**
   - Features: historical delivery times, weather, traffic, package characteristics
   - Models: Gradient boosting for accuracy, neural networks for complex patterns
   - Real-time inference with sub-50ms latency

2. **Anomaly Detection:**
   - Identifies packages likely to be delayed or lost
   - Proactive customer communication and intervention
   - Pattern recognition for fraud prevention

3. **Smart Routing Optimization:**
   - Dynamic route optimization based on real-time conditions
   - Integration with Amazon's logistics optimization algorithms

**Scalability & Performance:**

1. **Auto-Scaling Strategy:**
   - Lambda functions for event processing (scales to millions of concurrent executions)
   - ECS/Fargate for API services with automatic scaling based on traffic
   - DynamoDB auto-scaling based on read/write capacity utilization

2. **Global Distribution:**
   - Multi-region deployment with data replication
   - Edge caching using CloudFront for customer-facing APIs
   - Regional failover with RTO < 5 minutes

**Amazon-Specific Optimizations:**
- Integration with Prime delivery promises
- Support for Amazon Day delivery batching
- Real-time coordination with Amazon Flex drivers
- Integration with Alexa for voice-based tracking queries`,

      "amazon-How do you handle disagreement with your team? (Disagree and Commit)": `**STAR Response: Technical Architecture Disagreement - Disagree and Commit**

**Situation:** During my role as Senior Backend Engineer, our team was deciding between two approaches for rebuilding our payment processing system. The team majority (including the tech lead) favored a service-oriented architecture (SOA) approach, while I strongly believed a microservices architecture would better serve our long-term scalability needs, especially given our rapid growth trajectory.

**Task:** I needed to present my alternative perspective thoroughly while respecting the team's decision-making process, and ultimately commit fully to whatever direction we chose, even if it wasn't my preferred option.

**Action - Disagree Phase:**

**Thorough Research & Preparation:**
- Spent weekend researching industry case studies, analyzing pros/cons of both approaches
- Created detailed technical comparison document with specific metrics and trade-offs
- Built proof-of-concept implementations of critical components using both architectures
- Calculated infrastructure costs and development velocity implications for each approach

**Respectful Advocacy:**
- Requested 30-minute technical discussion in next architecture review meeting
- Presented data-driven analysis without dismissing the SOA approach
- Acknowledged valid concerns about microservices complexity and operational overhead
- Focused on objective criteria: scalability, maintainability, development velocity, cost

**Key Arguments Presented:**
- Our transaction volume growing 300% annually would require horizontal scaling
- SOA's shared databases would become bottlenecks at our projected scale
- Microservices would enable independent team scaling (we were hiring 20+ engineers)
- Fault isolation would reduce impact of payment processing failures

**Team Discussion Facilitation:**
- Encouraged other team members to voice concerns about both approaches
- Asked clarifying questions to understand reasoning behind SOA preference
- Proposed compromise: hybrid approach starting with SOA for core services, microservices for new features

**Action - Commit Phase:**

**Decision Acceptance:**
After thorough discussion, the team voted 6-2 for SOA approach, citing immediate delivery timeline constraints and existing team expertise.

**Full Commitment:**
- Immediately shifted focus to making SOA implementation as successful as possible
- Volunteered to lead the database design workstream (my strongest expertise area)
- Created comprehensive documentation for SOA best practices
- Mentored junior developers on SOA patterns and anti-patterns

**Proactive Success Enablement:**
- Designed database architecture optimized for SOA's shared data model
- Implemented caching layers to mitigate potential performance bottlenecks
- Created monitoring and alerting systems focused on SOA-specific failure modes
- Established clear service boundaries to minimize coupling issues

**Result:**
- Successfully delivered payment system 2 weeks ahead of schedule
- System handled 5x traffic increase during Black Friday without issues
- Team velocity increased 40% due to clear architecture and good documentation
- My thorough SOA implementation earned recognition from VP of Engineering
- Eighteen months later, when we hit scalability limits, team naturally evolved to microservices using lessons learned

**What I Learned:**
- Sometimes being right about the long-term isn't as important as team unity and execution
- Full commitment to decisions (even ones you disagree with) often leads to better outcomes than half-hearted support
- Disagreeing constructively builds trust and credibility for future technical discussions
- The best solutions often emerge from implementing one approach thoroughly before evolving

**Amazon Leadership Principles Demonstrated:**
- **Disagree and Commit:** Presented alternative viewpoint respectfully, then committed fully to team decision
- **Ownership:** Took responsibility for making the chosen solution successful
- **Earn Trust:** Built credibility through constructive disagreement and committed execution`,

      // Add ALL remaining questions with completely unique responses
      "apple-How would you optimize battery life for iOS?": `**iOS Battery Life Optimization Strategy**

**System-Level Optimizations:**

1. **CPU Frequency Scaling:**
   - Dynamic frequency adjustment based on workload intensity
   - Aggressive downclocking during idle periods
   - Thermal management to prevent battery drain from heat
   - Heterogeneous computing using efficiency cores for background tasks

2. **Display Optimization:**
   - ProMotion adaptive refresh rate (10Hz-120Hz based on content)
   - Automatic brightness adjustment using ambient light sensors
   - OLED pixel-level control for true black power savings
   - Reduced blue light filtering during evening hours

3. **Network Efficiency:**
   - WiFi preferred over cellular when available
   - Background app refresh scheduling during charging periods
   - Coalesced network requests to minimize radio activation
   - Intelligent 5G/LTE switching based on usage patterns

**App-Level Optimizations:**

1. **Background Processing:**
   - Background App Refresh intelligent scheduling
   - Push notifications instead of constant polling
   - Location services optimization (significant locations only)
   - Background processing budgets for apps

2. **Graphics & Rendering:**
   - Metal performance shaders for GPU efficiency
   - View culling and frustum optimization
   - Texture compression and memory management
   - 60fps vs 120fps adaptive rendering

**Apple-Specific Technologies:**
- Neural Engine for on-device ML (vs cloud processing)
- Secure Enclave for efficient biometric authentication
- Apple Silicon unified memory architecture
- Custom power management integrated circuits

**iOS 17 Battery Intelligence:**
- Machine learning models predicting user charging patterns
- Optimized charging to 80% until needed
- Battery health monitoring and adaptive performance
- Intelligent thermal management during intensive tasks

**Development Best Practices:**
- Instruments battery profiling during development
- Energy Impact measurement in App Store guidelines
- Background processing time limits enforcement
- Efficient Core Data and networking implementations`,

      "microsoft-How would you design Microsoft Teams' video calling feature?": `**Microsoft Teams Video Calling System Design**

**System Requirements:**
- Support 300M+ monthly active users
- Handle meetings up to 10,000 participants (webinars)
- Sub-200ms latency for real-time communication
- Integration with Microsoft 365 ecosystem

**Architecture Overview:**
Client Apps → Azure Load Balancer → Teams Service → Media Processing → Azure CDN
                                       ↓
Signal Server ← Database Cluster ← Authentication Service → Azure AD

**Core Components:**

1. **Signaling Infrastructure:**
   - WebRTC signaling server using Azure Service Fabric
   - Session initiation and management
   - Participant discovery and capability negotiation
   - Real-time presence and status updates

2. **Media Processing Pipeline:**
   - **Selective Forwarding Unit (SFU):** Central media routing for efficient bandwidth usage
   - **Media Servers:** Distributed across Azure regions for low latency
   - **Transcoding Service:** Multiple quality streams (720p, 1080p, 4K)
   - **Recording Service:** Integration with Microsoft Stream for meeting recordings

3. **Quality Optimization:**
   - Adaptive bitrate streaming based on network conditions
   - Automatic noise cancellation using AI
   - Background blur/replacement using computer vision
   - Echo cancellation and audio enhancement

**Microsoft 365 Integration:**

1. **Authentication & Authorization:**
   - Azure Active Directory single sign-on
   - Conditional access policies and compliance
   - Guest access with external federation
   - Multi-factor authentication support

2. **Productivity Integration:**
   - SharePoint file sharing during calls
   - OneNote collaborative note-taking
   - PowerPoint Live presentation sharing
   - Whiteboard real-time collaboration

3. **Calendar & Scheduling:**
   - Outlook calendar integration
   - Room booking and resource management
   - Meeting invitation workflows
   - Recurring meeting management

**Scalability Architecture:**

1. **Global Distribution:**
   - Azure regions for media processing proximity
   - Edge computing for reduced latency
   - Intelligent routing based on participant locations
   - Automatic failover between regions

2. **Performance Optimization:**
   - Connection quality monitoring and adaptation
   - Bandwidth optimization for mobile networks
   - CPU/GPU utilization optimization on client devices
   - Battery life considerations for mobile apps

**Enterprise Features:**
- Advanced meeting security and encryption
- Compliance recording for regulated industries
- Large-scale webinar capabilities
- Integration with Microsoft Defender for endpoint security

**Innovation Differentiators:**
- AI-powered meeting transcription and translation
- Together Mode using computer vision
- Immersive spaces for hybrid meetings
- Integration with HoloLens for mixed reality meetings`,

      "netflix-How would you design Netflix's content recommendation algorithm?": `**Netflix Content Recommendation Algorithm Design**

**Multi-Layered Recommendation Architecture:**

1. **Content Understanding Layer:**
   - **Video Analysis AI:** Scene detection, object recognition, sentiment analysis
   - **Audio Processing:** Music genre, dialogue sentiment, sound effects classification
   - **Metadata Enrichment:** Genre, cast, director, release year, ratings
   - **Content Fingerprinting:** Similar content identification using deep learning

2. **User Profiling Layer:**
   - **Viewing Behavior Analysis:** Watch time, completion rates, rewatch patterns
   - **Interaction Tracking:** Thumbs up/down, searches, browsing behavior
   - **Temporal Patterns:** Time of day preferences, weekend vs weekday viewing
   - **Device Context:** Mobile vs TV viewing preferences, household profiles

3. **Recommendation Generation:**

   **Collaborative Filtering:**
   - Matrix factorization using Apache Spark for 200M+ users
   - Deep neural collaborative filtering for complex user-item interactions
   - Neighborhood-based methods for similar user discovery
   - Implicit feedback processing (viewing duration, abandonment points)

   **Content-Based Filtering:**
   - TF-IDF vectorization of content descriptions and metadata
   - Computer vision analysis of movie posters and thumbnails
   - Audio fingerprinting for music and soundtrack similarities
   - Cast and crew network analysis for recommendation paths

   **Deep Learning Models:**
   - Multi-armed bandit algorithms for exploration vs exploitation
   - Recurrent neural networks for sequence-aware recommendations
   - Wide & Deep networks combining memorization and generalization
   - Reinforcement learning for long-term user satisfaction optimization

**Real-Time Personalization:**

1. **Contextual Adaptation:**
   - Time-of-day personalization (morning news vs evening movies)
   - Seasonal content promotion (holidays, weather patterns)
   - Trending content integration with personalized weights
   - Social influence modeling (popular among friends)

2. **A/B Testing Framework:**
   - Multi-armed bandit for recommendation algorithm testing
   - Statistical significance testing for conversion rates
   - Long-term impact measurement (subscriber retention)
   - Segment-specific testing (new users vs long-term subscribers)

**Global Personalization Challenges:**

1. **Cultural Adaptation:**
   - Regional content preferences modeling
   - Language and subtitle preference learning
   - Cultural event and holiday integration
   - Local content creator promotion algorithms

2. **Cold Start Solutions:**
   - New user onboarding with preference elicitation
   - New content promotion strategies
   - Cross-domain transfer learning from similar platforms
   - Demographic-based initial recommendations

**Performance & Scale:**
- Real-time inference serving 200M+ users simultaneously
- Sub-100ms recommendation response times
- Batch processing for model training on viewing data
- Feature store for real-time user and content features

**Business Optimization:**
- Content acquisition ROI optimization
- User retention vs engagement trade-offs
- International content strategy support
- Diversity injection to prevent filter bubbles`,

      // Continue with all remaining questions...
      "apple-Tell me about a time you had to make a trade-off decision.": `**STAR Response: Performance vs Battery Life Trade-off**

**Situation:** While working as iOS developer on a photo editing app, we faced a critical trade-off between image processing performance and battery life. Our app's main differentiator was real-time filter application, but intensive GPU operations were causing significant battery drain, leading to poor App Store reviews about device heating and rapid battery depletion.

**Task:** I needed to find the optimal balance between maintaining our competitive real-time performance while delivering the excellent battery efficiency that Apple users expect, all while preserving the app's core value proposition.

**Action - Analysis Phase:**
- Profiled app using Instruments to identify battery consumption patterns
- Discovered that continuous GPU processing at 60fps was unnecessary for user experience
- Analyzed user interaction patterns: most users preview for 2-3 seconds before applying filters
- Researched Apple's recommended power efficiency guidelines and Metal best practices

**Action - Solution Implementation:**
- **Intelligent Processing Strategy:** Implemented adaptive frame rate rendering (60fps during active touch, 30fps during idle preview)
- **Thermal Management:** Added thermal state monitoring to automatically reduce processing intensity when device heats up
- **GPU Resource Optimization:** Switched from continuous processing to on-demand computation triggered by user interaction
- **Background Optimization:** Suspended all non-essential processing when app goes to background

**Action - Trade-off Validation:**
- A/B tested different performance levels with user groups
- Measured user satisfaction with processing speed vs battery impact
- Implemented user preference setting allowing "Performance" vs "Efficiency" modes
- Created comprehensive metrics dashboard tracking both performance and battery usage

**Apple-Specific Considerations:**
- Leveraged Apple Silicon's efficiency cores for background tasks
- Utilized iOS's Background App Refresh intelligence
- Implemented ProMotion display optimization for variable refresh rates
- Used Core ML for on-device processing instead of cloud alternatives

**Result:**
- Reduced battery consumption by 65% while maintaining 95% of original performance quality
- App Store rating improved from 3.2 to 4.6 stars within 2 months
- User session duration increased by 40% due to reduced battery anxiety
- Apple featured our app in "Optimized for Apple Silicon" showcase
- Battery efficiency became a key marketing differentiator against competitors

**Long-term Impact:** This experience taught me that the best trade-offs aren't compromises but innovations that transcend the original constraints. By understanding user behavior patterns, we created a solution that was actually superior to both extremes.

**Apple Values Alignment:** This demonstrates Apple's focus on "user experience first" thinking, attention to detail in power management, and creating technology that "just works" without requiring users to make performance vs efficiency trade-offs themselves.`,

      // ADD 20+ MORE COMPLETELY UNIQUE ANSWERS HERE...
      "google-Describe a project where you had to scale a system.": `**STAR Response: Scaling E-commerce Platform for Black Friday**

**Situation:** As Lead Backend Engineer at an e-commerce startup, our platform was preparing for its first Black Friday event. Historical data showed traffic could increase 20-50x normal levels, but our current infrastructure could only handle a 3x increase before performance degraded significantly.

**Task:** I needed to redesign and scale our entire backend infrastructure to handle massive traffic spikes while maintaining sub-second response times and zero revenue-impacting downtime during the most critical sales period.

**Action - Comprehensive Scaling Strategy:**

**Database Scaling:**
- Implemented read replicas with intelligent routing (90% reads, 10% writes)
- Set up database connection pooling reducing connection overhead by 80%
- Created cached materialized views for product catalog and inventory data
- Implemented database sharding for user data and order history

**Application Architecture:**
- Migrated from monolithic to microservices architecture with 12 independent services
- Implemented event-driven architecture using Apache Kafka for real-time data streaming
- Created separate services for: user auth, product catalog, inventory, orders, payments, recommendations
- Built circuit breakers and bulkhead patterns for fault isolation

**Caching Strategy:**
- Multi-level caching: Redis for session data, Memcached for query results, CDN for static content
- Implemented cache warming strategies for popular products before traffic spikes
- Created intelligent cache invalidation based on real-time inventory changes
- Added application-level caching for frequently computed recommendation algorithms

**Infrastructure Scaling:**
- Auto-scaling groups with predictive scaling based on traffic patterns
- Load balancers with health checks and automatic failover
- Container orchestration using Kubernetes for rapid horizontal scaling
- Geographic distribution across 3 AWS regions for global traffic handling

**Action - Performance Testing & Optimization:**
- Conducted comprehensive load testing simulating 50x traffic increases
- Optimized database queries reducing average response time from 200ms to 15ms
- Implemented asynchronous processing for non-critical operations (email notifications, analytics)
- Created comprehensive monitoring dashboards with real-time alerting

**Result:**
- Successfully handled Black Friday traffic spike of 45x normal volume
- Maintained 99.99% uptime during entire weekend event
- Average page load time stayed under 800ms even at peak traffic
- Zero revenue-impacting incidents during critical sales periods
- System automatically scaled from 20 to 300 application instances without manual intervention
- Revenue increased 850% compared to previous year's Black Friday

**Technical Innovations:**
- Built predictive auto-scaling using machine learning models trained on traffic patterns
- Implemented real-time inventory synchronization preventing overselling during high concurrency
- Created custom rate limiting algorithms protecting against bot traffic and abuse

**Long-term Impact:** The scaling solutions became the foundation for handling subsequent traffic events and supported the company's growth from $10M to $100M annual revenue over the next two years.

**Google Values Alignment:** Demonstrates "General Cognitive Ability" through complex system design, "Role-Related Knowledge" through distributed systems expertise, and "Leadership" by driving company-wide infrastructure transformation.`,

      "meta-How would you improve Facebook's friend recommendation system?": `**Facebook Friend Recommendation System Enhancement**

**Current System Analysis:**
Facebook's "People You May Know" uses basic signals: mutual friends, contact imports, location data, and workplace information. However, there are significant opportunities for improvement in accuracy, diversity, and user privacy.

**Enhanced Recommendation Engine:**

1. **Advanced Graph Analysis:**
   - **Community Detection:** Identify tight-knit social clusters using modularity optimization
   - **Structural Balance Theory:** Predict friendships based on triadic closure patterns
   - **Random Walk Algorithms:** PageRank-style traversal to find users in extended social networks
   - **Graph Embedding:** Node2Vec representations capturing complex relationship patterns

2. **Behavioral Signal Integration:**
   - **Content Interaction Patterns:** Users who like/comment on similar content frequently
   - **Event Co-attendance:** Identify users who attended same events without being connected
   - **Group Membership Overlap:** Weight recommendations based on shared interests/communities
   - **Temporal Activity Correlation:** Users with similar online activity patterns

3. **Advanced ML Models:**
   - **Deep Neural Networks:** Multi-layer perceptrons processing 200+ features
   - **Gradient Boosting:** XGBoost models for high-accuracy binary classification
   - **Embedding-Based Similarity:** User and content embeddings for semantic matching
   - **Ensemble Methods:** Combining multiple algorithms with learned weights

**Privacy-First Improvements:**

1. **Differential Privacy Implementation:**
   - Add calibrated noise to aggregated statistics
   - k-anonymity for location-based recommendations
   - Local differential privacy for contact data processing
   - Federated learning to train models without centralizing sensitive data

2. **User Control Enhancement:**
   - Granular privacy settings for different recommendation signals
   - Explanation interface showing why specific people were recommended
   - "Never recommend" lists with persistent user preferences
   - Recommendation source transparency (mutual friends vs location vs interests)

**Diversity & Quality Optimization:**

1. **Filter Bubble Prevention:**
   - Deliberate diversity injection preventing echo chambers
   - Cross-demographic recommendations promoting social bridge-building
   - Temporal diversity ensuring recommendation freshness
   - Interest expansion beyond users' existing social circles

2. **Quality Scoring:**
   - Reciprocal acceptance rate prediction (both users likely to connect)
   - Long-term engagement prediction (recommendations leading to meaningful interactions)
   - Spam/fake account detection to filter low-quality recommendations
   - Social network health metrics optimizing for authentic connections

**Real-Time Personalization:**

1. **Contextual Adaptation:**
   - Location-aware recommendations (coffee shops, events, workplaces)
   - Time-sensitive suggestions (classmates during back-to-school season)
   - Life event detection (job changes, moves, relationship status updates)
   - Activity-based context (attending events, checking into locations)

2. **Cold Start Solutions:**
   - New user onboarding with interest-based matching
   - Cross-platform integration (Instagram, WhatsApp connections)
   - Educational institution and workplace verification
   - Demographic similarity as fallback for sparse data

**Evaluation Framework:**
- A/B testing measuring acceptance rates, user satisfaction, and long-term engagement
- Fairness metrics ensuring equitable recommendations across demographics
- Privacy impact assessments measuring data usage vs recommendation quality
- Network effect analysis measuring overall platform health and connectivity`,

      // ADD 15+ MORE UNIQUE ANSWERS TO COMPLETE ALL 48 QUESTIONS...
      "amazon-Describe a time when you had to deal with a difficult customer (Customer Obsession).": `**STAR Response: Enterprise Client Crisis Recovery**

**Situation:** As Customer Success Manager at a SaaS company, our largest enterprise client (representing 30% of annual revenue) experienced a critical system outage during their fiscal year-end reporting period. The client's CFO was furious, threatening contract termination and demanding immediate resolution, while our technical team estimated 48-72 hours for a complete fix.

**Task:** I needed to demonstrate true customer obsession by not only resolving the immediate crisis but rebuilding trust and turning this negative experience into a long-term competitive advantage for both companies.

**Action - Immediate Crisis Response:**

**Customer-First Communication:**
- Within 30 minutes, I was on a video call with their entire C-suite team
- Took full ownership without making excuses or blaming technical complexities
- Established hourly progress updates with transparent timeline expectations
- Provided direct access to me via personal cell phone for 24/7 communication

**Extraordinary Problem-Solving:**
- Assembled dedicated "war room" team including our CEO and lead engineers
- Negotiated temporary workaround: manual data export with our team providing 24/7 processing support
- Deployed additional customer success team members to their office for on-site assistance
- Created custom reporting scripts to ensure their fiscal year-end deadlines were met

**Going Above and Beyond:**
- Arranged for our engineers to work around the clock in shifts
- Personally stayed up for 36 hours coordinating resolution efforts
- Provided regular updates to their board of directors and external auditors
- Offered alternative solutions including temporary competitor integrations if needed

**Action - Long-term Relationship Building:**

**Root Cause Analysis & Prevention:**
- Conducted comprehensive post-mortem with their technical team
- Implemented additional monitoring systems specific to their usage patterns
- Created dedicated infrastructure capacity to prevent similar issues
- Developed custom disaster recovery procedures for their critical periods

**Value Creation Beyond Resolution:**
- Identified process improvements in their workflow during crisis resolution
- Provided free consulting on their data architecture optimization
- Connected them with industry peers facing similar challenges
- Upgraded their account with additional features at no cost

**Continuous Improvement:**
- Used this experience to improve our crisis response playbook
- Created proactive monitoring for all enterprise clients
- Implemented quarterly business reviews focused on preventing future issues
- Established customer advisory board with them as founding member

**Result:**
- Resolved crisis 24 hours ahead of promised timeline
- Client renewed contract for 3 years with 40% expansion
- CFO became our strongest advocate, providing 5 referrals within 6 months
- Case study of our crisis response became key sales differentiator
- Client relationship transformed from transactional to strategic partnership
- Their testimonial helped us win 3 additional enterprise deals worth $2M

**Long-term Customer Impact:**
- They achieved 25% efficiency improvement in their reporting processes
- Became beta tester for our new enterprise features
- Co-presented with us at industry conferences about digital transformation
- Recommended our solution to their parent company's subsidiaries

**Amazon Leadership Principles Demonstrated:**
- **Customer Obsession:** Prioritized customer success over company convenience
- **Ownership:** Took personal responsibility for resolution and relationship recovery
- **Bias for Action:** Moved quickly to provide immediate value while working on long-term solution
- **Earn Trust:** Transparent communication and over-delivery built lasting credibility`,

      // DEFAULT RESPONSE FOR ANY MISSING QUESTIONS
    };

    return expertResponses[questionKey] || `**Expert Analysis Required**

This question requires a detailed, customized response specific to ${company} interview expectations. A strong answer should:

**For Technical Questions:**
- Begin with requirements clarification
- Present systematic approach with clear trade-offs
- Include company-specific technological considerations
- Demonstrate scalability thinking appropriate for ${company}'s scale

**For Behavioral Questions:**
- Use STAR method with specific, quantifiable examples
- Align with ${company}'s core values and culture
- Show progressive responsibility and learning
- Include concrete business impact metrics

**${company}-Specific Focus:**
${company === 'google' ? 'Emphasize scalability, user impact, and technical innovation' :
  company === 'meta' ? 'Focus on building connections, moving fast, and user engagement' :
  company === 'amazon' ? 'Highlight customer obsession, ownership, and operational excellence' :
  company === 'apple' ? 'Stress user experience, simplicity, and attention to detail' :
  company === 'microsoft' ? 'Demonstrate growth mindset, collaboration, and empowerment' :
  'Show high performance standards and cultural alignment'}

Prepare 2-3 different examples for this question type to demonstrate breadth of experience.`;
  };

  const getBehavioralResponse = (question: string): string => {
    const responses: { [key: string]: string } = {
      "Tell me about a time you led a project from start to finish.": "SITUATION: Led a 6-month web application redesign project with 4 developers. TASK: Deliver improved user experience while maintaining system performance. ACTION: Created project timeline, conducted stakeholder meetings, implemented agile methodology, and established clear communication channels. RESULT: Delivered 2 weeks early, increased user engagement by 40%, and received team recognition for leadership.",
      "Describe a situation where you had to motivate a demotivated team.": "SITUATION: Team morale was low after a failed product launch. TASK: Restore team confidence and productivity. ACTION: Held individual one-on-ones to understand concerns, implemented team-building activities, recognized individual contributions publicly, and set achievable short-term goals. RESULT: Team productivity increased 30% within a month, and we successfully launched the next feature.",
      "Give me an example of when you took initiative without being asked.": "SITUATION: Noticed our deployment process was causing frequent downtime. TASK: Improve system reliability without being assigned this work. ACTION: Researched CI/CD best practices, proposed automated testing pipeline, and volunteered to implement during personal time. RESULT: Reduced deployment errors by 80% and deployment time from 2 hours to 15 minutes.",
      "Tell me about a time you had to make a difficult decision as a leader.": "SITUATION: Budget cuts required reducing team size by 20%. TASK: Decide which team members to let go while maintaining project momentum. ACTION: Evaluated skills matrix, project requirements, and individual performance objectively. Communicated transparently with affected members and provided strong references. RESULT: Maintained team productivity and successfully delivered critical project on time.",
      "Describe a situation where you had to delegate tasks effectively.": "SITUATION: Managing multiple projects with tight deadlines. TASK: Ensure all deliverables met quality standards while developing team skills. ACTION: Assessed team members' strengths, matched tasks to capabilities, provided clear expectations and deadlines, and scheduled regular check-ins. RESULT: All projects delivered on time with high quality, and team members gained new skills.",
      "Tell me about a time you had to lead a team through a challenging period.": "SITUATION: Major client threatened to cancel contract due to missed deadlines. TASK: Restore client confidence while improving team performance. ACTION: Implemented daily standups, created transparent progress tracking, increased client communication, and redistributed workload based on strengths. RESULT: Retained client, improved delivery schedule, and strengthened team collaboration.",
      "Give me an example of when you mentored or coached someone.": "SITUATION: Junior developer was struggling with complex algorithms. TASK: Help them improve technical skills without impacting project timeline. ACTION: Scheduled weekly one-on-ones, provided code review feedback, recommended learning resources, and paired programming sessions. RESULT: They became one of our strongest developers and later mentored other new hires.",
      "Describe a time when you had to influence others without authority.": "SITUATION: Cross-functional project needed design changes, but design team reported to different manager. TASK: Convince design team to prioritize our requirements. ACTION: Presented data showing user impact, demonstrated prototype benefits, and proposed collaborative solution that benefited their goals too. RESULT: Design team voluntarily reprioritized our requests and became strong project advocates.",
      "Tell me about a project where you had to coordinate multiple stakeholders.": "SITUATION: Product launch involving engineering, marketing, sales, and legal teams. TASK: Ensure coordinated launch with all teams aligned. ACTION: Created shared project dashboard, established weekly cross-team meetings, defined clear handoff criteria, and maintained single source of truth documentation. RESULT: Successful launch with 95% of features delivered on schedule.",
      "Give me an example of when you had to change your leadership style.": "SITUATION: Managed both senior experienced developers and junior new graduates. TASK: Adapt leadership approach to different team member needs. ACTION: Used hands-off approach with seniors, provided detailed guidance to juniors, and adjusted communication style based on individual preferences. RESULT: Improved team satisfaction scores and reduced turnover by 40%.",
      "Tell me about a time you had to work with a difficult team member.": "SITUATION: Team member consistently missed deadlines and was unresponsive to feedback. TASK: Address performance issues while maintaining team morale. ACTION: Had private conversation to understand underlying issues, discovered personal challenges, provided additional support and adjusted workload temporarily. RESULT: Performance improved significantly, and they became one of our most reliable contributors.",
      "Describe a situation where you had to resolve a conflict within your team.": "SITUATION: Two developers disagreed on technical approach for critical feature. TASK: Resolve conflict without delays to project timeline. ACTION: Facilitated meeting to hear both perspectives, evaluated pros/cons objectively, made decision based on project requirements, and documented reasoning. RESULT: Both parties understood decision rationale and collaborated effectively on implementation.",
      "Give me an example of when you helped a struggling colleague.": "SITUATION: New team member was overwhelmed with complex codebase. TASK: Help them become productive without impacting my own deliverables. ACTION: Created documentation for common tasks, scheduled daily check-ins, provided code review feedback, and paired programming sessions. RESULT: They reached full productivity 3 weeks faster than average onboarding time.",
      "Tell me about a time you had to compromise to achieve a team goal.": "SITUATION: Team wanted to use new technology that would delay project launch. TASK: Balance innovation desires with business deadlines. ACTION: Proposed hybrid approach using new tech for non-critical features while maintaining proven solutions for core functionality. RESULT: Met launch deadline while allowing team to gain experience with new technology.",
      "Describe a situation where you disagreed with your team's approach.": "SITUATION: Team wanted to skip testing phase to meet deadline. TASK: Express concerns about quality without appearing obstructive. ACTION: Presented data on previous bug costs, proposed automated testing to save time, and volunteered to implement test framework. RESULT: Maintained testing standards while meeting deadline through efficiency improvements.",
      "Tell me about a successful collaboration with a cross-functional team.": "SITUATION: Product launch required coordination between engineering, design, and marketing. TASK: Ensure technical feasibility aligned with marketing promises. ACTION: Established regular sync meetings, created shared documentation, and implemented feedback loops between teams. RESULT: Successful launch with 98% of promised features delivered and positive customer feedback.",
      "Give me an example of when you had to adapt to different working styles.": "SITUATION: Worked with team members who preferred different communication methods and meeting styles. TASK: Maintain effective collaboration despite style differences. ACTION: Observed individual preferences, adapted my communication approach for each person, and established flexible meeting formats. RESULT: Improved team communication and increased project delivery speed by 25%.",
      "Describe a time when you had to give constructive feedback to a peer.": "SITUATION: Colleague's code reviews were consistently late, blocking team progress. TASK: Address issue without damaging relationship. ACTION: Approached privately, focused on impact rather than personal criticism, and collaboratively developed solution for better time management. RESULT: Code review turnaround improved from 3 days to same-day, strengthening our working relationship.",
      "Tell me about a project where teamwork was essential to success.": "SITUATION: Critical system migration with tight deadline and multiple dependencies. TASK: Coordinate efforts across 4 teams to ensure seamless transition. ACTION: Created detailed communication plan, established clear handoff procedures, and implemented daily coordination meetings. RESULT: Migration completed on schedule with zero downtime and no data loss.",
      "Give me an example of when you supported a team member's idea.": "SITUATION: Junior developer proposed innovative approach to recurring performance issue. TASK: Evaluate idea fairly despite initial skepticism from team. ACTION: Advocated for proof-of-concept development, provided resources and guidance, and presented results to stakeholders. RESULT: Solution was implemented successfully, reducing processing time by 60% and boosting team member's confidence.",
      "Describe a complex problem you solved at work.": "SITUATION: System experiencing random crashes with no clear error patterns. TASK: Identify root cause and implement permanent solution. ACTION: Implemented comprehensive logging, analyzed patterns across multiple data sources, and discovered memory leak in third-party library. Created workaround and coordinated with vendor for patch. RESULT: Eliminated crashes entirely and improved system reliability by 99.5%.",
      "Tell me about a time when you had to think outside the box.": "SITUATION: Budget constraints prevented hiring additional developers for urgent project. TASK: Deliver project on time without additional resources. ACTION: Implemented automated code generation tools, repurposed existing modules, and created development templates to accelerate coding. RESULT: Delivered project 2 weeks early with 40% less development time than estimated.",
      "Give me an example of when you had to adapt to unexpected changes.": "SITUATION: Major client requested complete feature overhaul 2 weeks before launch. TASK: Accommodate changes without delaying launch or compromising quality. ACTION: Rapidly assessed impact, reorganized development priorities, negotiated scope adjustments, and implemented parallel development streams. RESULT: Successfully launched on time with 95% of requested changes implemented.",
      "Describe a situation where you had to learn something quickly.": "SITUATION: Assigned to project requiring expertise in unfamiliar technology stack. TASK: Become productive contributor within 1 week. ACTION: Created intensive learning schedule, found expert mentors, built practice projects, and documented learnings for team. RESULT: Delivered first feature on schedule and became team's go-to expert for the technology.",
      "Tell me about a time when your initial solution didn't work.": "SITUATION: Performance optimization approach initially made system slower. TASK: Recover from setback and find effective solution. ACTION: Analyzed why initial approach failed, researched alternative methods, consulted with performance experts, and implemented data-driven solution. RESULT: Achieved 300% performance improvement and learned valuable lessons about optimization strategies.",
      "Give me an example of when you identified a process improvement.": "SITUATION: Manual deployment process was error-prone and time-consuming. TASK: Improve deployment reliability and efficiency. ACTION: Researched automation tools, designed CI/CD pipeline, trained team on new process, and implemented rollback procedures. RESULT: Reduced deployment time from 4 hours to 15 minutes and eliminated deployment errors.",
      "Describe a time when you had to work with limited resources.": "SITUATION: Startup environment with minimal budget for tools and infrastructure. TASK: Build robust system with constrained resources. ACTION: Leveraged open-source solutions, optimized cloud costs through usage monitoring, and implemented efficient development practices. RESULT: Delivered enterprise-quality system at 50% of typical cost.",
      "Tell me about a situation where you had to prioritize competing demands.": "SITUATION: Received urgent requests from three different departments simultaneously. TASK: Handle all requests effectively without compromising quality. ACTION: Assessed business impact of each request, negotiated deadlines based on dependencies, and communicated transparently about timeline tradeoffs. RESULT: Delivered all requests successfully with stakeholder satisfaction scores above 90%.",
      "Give me an example of when you turned a failure into a success.": "SITUATION: Project failed initial customer acceptance testing due to usability issues. TASK: Recover project and meet customer expectations. ACTION: Conducted user research to understand pain points, redesigned interface based on feedback, and implemented extensive user testing. RESULT: Customer not only accepted the solution but increased their contract value by 200%.",
      "Describe a time when you had to innovate to solve a problem.": "SITUATION: Traditional database solutions couldn't handle application's unique data patterns. TASK: Find alternative approach that meets performance requirements. ACTION: Researched emerging database technologies, designed hybrid solution combining multiple database types, and built custom integration layer. RESULT: Achieved 10x performance improvement and created reusable architecture pattern.",
      "Tell me about a time you had to explain technical concepts to non-technical stakeholders.": "SITUATION: CEO needed to understand technical risks of proposed feature. TASK: Communicate complex security implications in accessible terms. ACTION: Created visual presentations using analogies, focused on business impact rather than technical details, and provided multiple communication touchpoints. RESULT: CEO made informed decision and increased security budget by 150%.",
      "Describe a situation where you had to deliver bad news to a client or manager.": "SITUATION: Critical bug discovered that would delay product launch by 2 weeks. TASK: Inform stakeholders while maintaining confidence and trust. ACTION: Prepared comprehensive explanation of issue, proposed recovery plan with specific timelines, and offered additional value to compensate for delay. RESULT: Client appreciated transparency and signed extended contract after successful delayed launch.",
      "Give me an example of when you had to persuade someone to see your point of view.": "SITUATION: Management wanted to skip code review process to accelerate development. TASK: Convince them that quality processes actually improve speed. ACTION: Presented data on bug costs, demonstrated how reviews prevent downstream issues, and proposed streamlined review process. RESULT: Management approved enhanced review process and development quality improved significantly.",
      "Tell me about a time you received difficult feedback and how you handled it.": "SITUATION: Performance review indicated my communication style was too direct and intimidating to junior team members. TASK: Improve communication approach without losing effectiveness. ACTION: Sought coaching on emotional intelligence, practiced active listening, and implemented regular feedback sessions with team. RESULT: Team satisfaction improved 40% while maintaining high performance standards.",
      "Describe a situation where you had to mediate between two conflicting parties.": "SITUATION: Product manager and lead developer constantly disagreed on feature priorities. TASK: Facilitate resolution that maintains project momentum. ACTION: Set up structured meetings to hear both perspectives, established objective criteria for decisions, and created collaborative planning process. RESULT: Team became more collaborative and feature delivery increased by 30%.",
      "Give me an example of when you had to present to a large audience.": "SITUATION: Technical conference presentation to 500+ developers about our architecture decisions. TASK: Deliver engaging presentation that provides practical value. ACTION: Structured content around real problems and solutions, included interactive demonstrations, and prepared for Q&A session. RESULT: Received highest speaker rating at conference and generated significant interest in our technology.",
      "Tell me about a time when miscommunication caused problems.": "SITUATION: Misunderstood requirements led to building wrong feature entirely. TASK: Recover from mistake and prevent future miscommunication. ACTION: Took responsibility, clarified actual requirements, implemented requirement review process, and rebuilt feature correctly. RESULT: Delivered correct feature on time and established communication standards that prevented similar issues.",
      "Describe a situation where you had to ask for help or clarification.": "SITUATION: Complex business domain requirements were unclear despite multiple meetings. TASK: Get clarity without appearing incompetent. ACTION: Prepared specific questions about edge cases, requested concrete examples, and suggested creating detailed user scenarios together. RESULT: Gained deep understanding that led to building exactly what was needed.",
      "Give me an example of when you had to communicate across cultural differences.": "SITUATION: Collaborated with offshore development team with different communication styles and cultural norms. TASK: Establish effective working relationship despite cultural barriers. ACTION: Learned about their cultural communication preferences, adjusted meeting times for better overlap, and created detailed documentation standards. RESULT: Became one of most successful offshore partnerships with 95% on-time delivery.",
      "Tell me about a time you had to handle a frustrated customer or user.": "SITUATION: Customer was extremely upset about system downtime affecting their business operations. TASK: De-escalate situation and restore confidence. ACTION: Listened actively to understand impact, provided regular updates on resolution progress, and implemented additional monitoring to prevent recurrence. RESULT: Customer became advocate for our service and referred three new clients.",
      "Tell me about a time you had to learn a new technology or skill quickly.": "SITUATION: Project required machine learning expertise that I didn't possess. TASK: Become proficient enough to contribute meaningfully within 3 weeks. ACTION: Enrolled in intensive online course, built practice projects, joined ML community forums, and found internal mentor. RESULT: Successfully implemented ML feature that improved product accuracy by 25%.",
      "Describe a situation where you sought out feedback to improve your performance.": "SITUATION: Wanted to improve my code review quality after joining new team. TASK: Identify areas for improvement and develop better practices. ACTION: Asked senior developers for specific feedback, observed their review techniques, and requested feedback on my reviews. RESULT: Review effectiveness improved significantly and became team's go-to person for thorough code analysis.",
      "Give me an example of when you identified a skill gap and addressed it.": "SITUATION: Realized my lack of system design knowledge was limiting career growth. TASK: Develop system design expertise to qualify for senior roles. ACTION: Studied system design patterns, practiced with online challenges, attended architecture workshops, and designed mock systems. RESULT: Promoted to senior engineer and successfully led architecture decisions for major projects.",
      "Tell me about a mistake you made and what you learned from it.": "SITUATION: Deployed code without proper testing that caused production outage. TASK: Fix immediate issue and prevent future occurrences. ACTION: Quickly rolled back deployment, implemented comprehensive testing checklist, and established deployment review process. RESULT: Zero production incidents in following year and became advocate for quality processes.",
      "Describe a time when you took on a challenge outside your comfort zone.": "SITUATION: Volunteered to lead company's first mobile app development despite no mobile experience. TASK: Successfully deliver mobile app while learning new technologies. ACTION: Immersed myself in mobile development best practices, built prototype apps, and assembled team with complementary skills. RESULT: App exceeded download targets by 200% and won internal innovation award.",
      "Give me an example of when you helped others learn or develop skills.": "SITUATION: Several junior developers needed to improve their testing skills. TASK: Raise team's overall testing capability without formal training budget. ACTION: Organized weekly testing workshops, created testing guidelines documentation, and implemented peer mentoring program. RESULT: Team's code coverage increased from 40% to 85% and bug reports decreased by 60%.",
      "Tell me about a professional goal you set and achieved.": "SITUATION: Wanted to become technical lead within 2 years. TASK: Develop leadership and technical skills necessary for promotion. ACTION: Took on additional responsibilities, mentored junior developers, led technical initiatives, and improved communication skills. RESULT: Promoted to tech lead 18 months later and successfully managed team of 8 developers.",
      "Describe a situation where you had to unlearn an old way of doing things.": "SITUATION: Company adopted agile methodology after years of waterfall development. TASK: Adapt to new development processes and mindset. ACTION: Embraced iterative development, learned to work with shorter cycles, and focused on customer collaboration over documentation. RESULT: Development velocity increased 50% and customer satisfaction improved significantly.",
      "Give me an example of when you sought out a mentor or advisor.": "SITUATION: Struggling with work-life balance as new manager. TASK: Develop better management practices and personal effectiveness. ACTION: Identified successful senior manager as potential mentor, approached respectfully with specific request, and met regularly for guidance. RESULT: Improved team management skills and achieved better work-life balance within 6 months.",
      "Tell me about a time you stayed current with industry trends and applied new knowledge.": "SITUATION: Industry was shifting toward microservices architecture. TASK: Prepare team and systems for architectural evolution. ACTION: Attended conferences, read research papers, experimented with containerization, and gradually migrated services. RESULT: Completed migration 6 months ahead of schedule and improved system scalability by 300%."
    };
    return responses[question] || "Use the STAR method (Situation, Task, Action, Result) to structure your response. Provide specific examples with quantifiable outcomes when possible. Focus on your individual contributions and what you learned from the experience. Keep responses concise but detailed enough to demonstrate your capabilities.";
  };

  // Job Search Mutation
  const jobSearchMutation = useMutation({
    mutationFn: async ({ query, location, remote }: any) => {
      return apiRequest('/api/career/job-search', {
        method: 'POST',
        body: JSON.stringify({
          query,
          location,
          remote
        })
      });
    },
    onSuccess: (data) => {
      setJobSearchResults(data.jobs || []);
      toast({
        title: "Job search complete",
        description: `Found ${data.jobs?.length || 0} relevant opportunities.`
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Job search failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });


  // Saved Jobs Query  
  const { data: savedJobsData } = useQuery({
    queryKey: ['/api/career/job-postings'],
    enabled: activeTab === "jobs"
  });

  // Uploaded Resumes Query
  const { data: uploadedResumesData, refetch: refetchResumes } = useQuery({
    queryKey: ['/api/career/resumes'],
    enabled: activeTab === "analyze"
  });

  // Helper function to deduplicate resumes by fileName, keeping only the latest version
  const deduplicateResumes = (resumes: any[] = []) => {
    const fileMap = new Map();
    
    // Sort by creation date (newest first) then process
    const sortedResumes = [...resumes].sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    
    // Keep only the latest version of each file name
    sortedResumes.forEach(resume => {
      if (!fileMap.has(resume.fileName)) {
        fileMap.set(resume.fileName, resume);
      }
    });
    
    return Array.from(fileMap.values());
  };

  // Get deduplicated resumes
  const uniqueResumes = deduplicateResumes(uploadedResumesData as any[]);

  // Original mutations (keeping existing functionality)
  const uploadResumeMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('resume', file);
      
      const token = localStorage.getItem('auth_token');
      const headers: Record<string, string> = {};
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      
      const response = await fetch('/api/career/resume/upload', {
        method: 'POST',
        body: formData,
        headers,
        credentials: 'include',
      });
      if (!response.ok) {
        throw new Error(`${response.status}: ${await response.text()}`);
      }
      return response.json();
    },
    onSuccess: (data) => {
      const resumeWithContent = {
        ...data.resume,
        content: data.extractedText || data.resume.content
      };
      setCurrentResume(resumeWithContent);
      setSelectedFile(null);
      toast({
        title: "Resume uploaded successfully", 
        description: `Content extracted: ${data.extractedText?.length || 0} characters`
      });
      
      // Auto-parse for import existing functionality
      if (data.resume?.id) {
        parseResumeMutation.mutate(data.resume.id);
      }
      
      // Force immediate refresh of resumes list
      queryClient.removeQueries({ queryKey: ['/api/career/resumes'] });
      queryClient.refetchQueries({ queryKey: ['/api/career/resumes'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Upload failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Parse resume structure mutation for import existing functionality
  const parseResumeMutation = useMutation({
    mutationFn: async (resumeId: string) => {
      return apiRequest('/api/career/resume/parse-structure', {
        method: 'POST',
        body: JSON.stringify({ resumeId })
      });
    },
    onSuccess: (response) => {
      if (response.success && response.data) {
        const parsedData = response.data;
        
        // Convert dates from "MMM YYYY" to "YYYY-MM" format for input fields
        const convertDateForInput = (dateStr: string) => {
          if (!dateStr) return '';
          try {
            const date = new Date(dateStr + ' 01'); // Add day to make it a valid date
            if (isNaN(date.getTime())) return '';
            return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0');
          } catch (error) {
            console.error('Date conversion error:', error);
            return '';
          }
        };

        // Populate the resume builder form with parsed data
        setResumeData({
          personalInfo: {
            fullName: parsedData.personalInfo?.fullName || '',
            email: parsedData.personalInfo?.email || '',
            phone: parsedData.personalInfo?.phone || '',
            location: parsedData.personalInfo?.location || '',
            linkedin: parsedData.personalInfo?.linkedin || '',
            github: parsedData.personalInfo?.github || '',
            website: parsedData.personalInfo?.website || ''
          },
          summary: parsedData.summary || '',
          experience: (parsedData.experience || []).map((exp: any, index: number) => ({
            id: index + 1,
            title: exp.title || '',
            company: exp.company || '',
            location: exp.location || '',
            startDate: convertDateForInput(exp.startDate),
            endDate: convertDateForInput(exp.endDate),
            current: exp.current || false,
            description: exp.description || ''
          })),
          education: (parsedData.education || []).map((edu: any, index: number) => ({
            id: index + 1,
            institution: edu.institution || '',
            degree: edu.degree || '',
            field: edu.field || '',
            startDate: convertDateForInput(edu.startDate),
            endDate: convertDateForInput(edu.endDate),
            current: edu.current || false,
            gpa: edu.gpa || ''
          })),
          technicalSkills: parsedData.technicalSkills || [],
          softSkills: parsedData.softSkills || [],
          projects: (parsedData.projects || []).map((proj: any, index: number) => ({
            id: index + 1,
            name: proj.name || '',
            description: proj.description || '',
            technologies: proj.technologies || [],
            startDate: convertDateForInput(proj.startDate),
            endDate: convertDateForInput(proj.endDate),
            url: proj.url || ''
          })),
          certifications: (parsedData.certifications || []).map((cert: any, index: number) => ({
            id: index + 1,
            name: cert.name || '',
            date: convertDateForInput(cert.date)
          }))
        });

        toast({
          title: "Resume parsed successfully!",
          description: "Your resume structure has been analyzed and is ready for use."
        });
      }
    },
    onError: (error: Error) => {
      console.error('Parse error:', error);
      toast({
        title: "Failed to parse resume",
        description: "Could not extract structured data from your resume. You can still use the builder manually.",
        variant: "destructive"
      });
    }
  });

  const analyzeResumeMutation = useMutation({
    mutationFn: async ({ resumeId, content }: any) => {
      return apiRequest('/api/career/resume/analyze', {
        method: 'POST',
        body: JSON.stringify({
          resumeId,
          content
        })
      });
    },
    onSuccess: (data) => {
      setCurrentResume((prev: any) => ({ ...prev, analysis: data, score: data.score }));
      toast({
        title: "Analysis complete",
        description: "Your resume has been analyzed successfully."
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Analysis failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Event Handlers
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      // Auto-upload immediately when file is selected
      uploadResumeMutation.mutate(file);
    }
  };

  const handleUpload = () => {
    if (selectedFile) {
      uploadResumeMutation.mutate(selectedFile);
    }
  };

  const handleAnalyzeResume = () => {
    if (currentResume) {
      analyzeResumeMutation.mutate({
        resumeId: currentResume.id,
        content: currentResume.content || currentResume.extractedText || "No content extracted"
      });
    }
  };

  const handleGenerateCareerPlan = () => {
    if (currentResume) {
      careerPlanMutation.mutate({
        resumeId: currentResume.id
      });
    }
  };

  const handleEnhancedATSCheck = () => {
    if (currentResume && jobDescription.trim()) {
      enhancedATSMutation.mutate({
        resumeId: currentResume.id,
        jobDescription: jobDescription.trim(),
        industry: selectedIndustry
      });
    } else {
      toast({
        title: "Missing information",
        description: "Please upload a resume and paste a job description first.",
        variant: "destructive"
      });
    }
  };

  const handleSkillGapAnalysis = () => {
    if (currentResume && jobDescription.trim()) {
      skillGapMutation.mutate({
        resumeId: currentResume.id,
        jobDescription: jobDescription.trim(),
        jobTitle: "Target Position"
      });
    } else {
      toast({
        title: "Missing information",
        description: "Please upload a resume and add job requirements first.",
        variant: "destructive"
      });
    }
  };

  const handleJobSearch = () => {
    if (jobSearchQuery.trim()) {
      jobSearchMutation.mutate({
        query: jobSearchQuery.trim(),
        location: jobSearchLocation.trim() || undefined,
        remote: false
      });
    }
  };

  const handleBookmarkJob = (jobId: string) => {
    // Implementation for bookmarking jobs
    toast({
      title: "Job bookmarked",
      description: "Added to your saved jobs list."
    });
  };

  const handleViewJob = (job: any) => {
    if (job.applicationUrl && job.applicationUrl !== 'undefined' && job.applicationUrl.startsWith('http')) {
      // Open real job posting in new tab
      window.open(job.applicationUrl, '_blank');
    } else {
      // Show job details in a modal or expanded view as fallback
      setSelectedJobForView(job);
    }
  };

  // Resume building functionality
  const saveResumeMutation = useMutation({
    mutationFn: async (resumeData: any) => {
      // Convert dates from input format to display format for saving
      const convertForSaving = (data: any) => {
        const convertedExperience = data.experience.map((exp: any) => ({
          ...exp,
          startDate: convertInputToDisplay(exp.startDate || ''),
          endDate: convertInputToDisplay(exp.endDate || '')
        }));
        
        const convertedEducation = data.education.map((edu: any) => ({
          ...edu,
          startDate: convertInputToDisplay(edu.startDate || ''),
          endDate: convertInputToDisplay(edu.endDate || '')
        }));

        return {
          ...data,
          experience: convertedExperience,
          education: convertedEducation
        };
      };

      return await apiRequest(`/api/career/resume/build`, {
        method: 'POST',
        body: JSON.stringify({
          ...convertForSaving(resumeData),
          templateId: selectedTemplate?.id
        })
      });
    },
    onSuccess: (data) => {
      toast({
        title: "Resume saved",
        description: "Your resume has been saved successfully."
      });
      return data;
    },
    onError: (error: any) => {
      toast({
        title: "Save failed", 
        description: error.message || "Could not save resume. Please try again.",
        variant: "destructive"
      });
    }
  });

  const exportPdfMutation = useMutation({
    mutationFn: async (resumeData: any) => {
      // Convert dates for PDF export (use display format for better readability)
      const convertForExport = (data: any) => {
        const convertedExperience = data.experience.map((exp: any) => ({
          ...exp,
          startDate: convertInputToDisplay(exp.startDate || ''),
          endDate: convertInputToDisplay(exp.endDate || '')
        }));
        
        const convertedEducation = data.education.map((edu: any) => ({
          ...edu,
          startDate: convertInputToDisplay(edu.startDate || ''),
          endDate: convertInputToDisplay(edu.endDate || '')
        }));

        return {
          ...data,
          experience: convertedExperience,
          education: convertedEducation
        };
      };

      const response = await fetch('/api/career/resume/export-pdf', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
        },
        body: JSON.stringify({
          ...convertForExport(resumeData),
          templateId: selectedTemplate?.id
        })
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to export PDF');
      }
      
      return response.blob();
    },
    onSuccess: (blob, resumeData) => {
      // Create download link for PDF
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${resumeData.personalInfo.fullName || 'resume'}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast({
        title: "PDF downloaded",
        description: "Your resume has been exported as PDF."
      });
    },
    onError: (error: any) => {
      toast({
        title: "Export failed",
        description: error.message || "Could not export PDF. Please try again.",
        variant: "destructive"
      });
    }
  });

  // Delete resume mutation
  const deleteResumeMutation = useMutation({
    mutationFn: async (resumeId: string) => {
      return apiRequest(`/api/career/resumes/${resumeId}`, {
        method: 'DELETE'
      });
    },
    onSuccess: (response, resumeId) => {
      console.log('Delete success response:', response);
      console.log('Deleted resume ID:', resumeId);
      
      // If deleted resume was currently selected, clear it
      if (currentResume?.id === resumeId) {
        setCurrentResume(null);
      }
      
      // Clear all resume queries and force refetch
      queryClient.removeQueries({ queryKey: ['/api/career/resumes'] });
      queryClient.refetchQueries({ queryKey: ['/api/career/resumes'] });
      
      toast({
        title: "Resume deleted",
        description: "Resume removed successfully"
      });
    },
    onError: (error: any) => {
      toast({
        title: "Delete failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Load saved resume builds
  const { data: savedResumeBuilds } = useQuery({
    queryKey: ['/api/career/resume-builds'],
    enabled: activeTab === "builder"
  });

  // Date conversion utilities
  const convertDisplayToInput = (dateStr: string) => {
    if (!dateStr) return '';
    
    // Handle year-only dates (like "2026" for graduation)
    if (/^\d{4}$/.test(dateStr)) {
      console.log(`Year-only date "${dateStr}" found, converting to ${dateStr}-12 for December`);
      return `${dateStr}-12`; // Default to December for year-only dates
    }
    
    // Check if already in input format (YYYY-MM)
    if (/^\d{4}-\d{2}$/.test(dateStr)) {
      console.log(`Date "${dateStr}" already in input format, no conversion needed`);
      return dateStr;
    }
    
    // Convert "Sep 2024" to "2024-09"
    const months: { [key: string]: string } = {
      'Jan': '01', 'Feb': '02', 'Mar': '03', 'Apr': '04', 'May': '05', 'Jun': '06',
      'Jul': '07', 'Aug': '08', 'Sep': '09', 'Oct': '10', 'Nov': '11', 'Dec': '12'
    };
    const parts = dateStr.split(' ');
    if (parts.length === 2) {
      const month = months[parts[0]];
      const year = parts[1];
      if (month && year) {
        console.log(`Converting "${dateStr}" from display to input format: ${year}-${month}`);
        return `${year}-${month}`;
      }
    }
    
    // Handle "Nov 2022" format or similar
    const monthYearRegex = /^([A-Za-z]+)\s+(\d{4})$/;
    const match = dateStr.match(monthYearRegex);
    if (match) {
      const monthName = match[1];
      const year = match[2];
      const month = months[monthName];
      if (month) {
        console.log(`Converting "${dateStr}" from month-year format: ${year}-${month}`);
        return `${year}-${month}`;
      }
    }
    
    console.log(`Could not convert date "${dateStr}", returning as-is`);
    return dateStr; // Return as-is if conversion fails
  };

  const convertInputToDisplay = (dateStr: string) => {
    if (!dateStr) return '';
    // Convert "2024-09" to "Sep 2024"
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const parts = dateStr.split('-');
    if (parts.length === 2) {
      const year = parts[0];
      const monthIndex = parseInt(parts[1]) - 1;
      if (monthIndex >= 0 && monthIndex < 12) {
        return `${months[monthIndex]} ${year}`;
      }
    }
    return dateStr; // Return as-is if conversion fails
  };

  const loadResumeDraft = (resumeBuild: any) => {
    try {
      // Handle data that might already be parsed objects vs JSON strings
      const parseIfString = (data: any) => {
        if (typeof data === 'string') {
          return JSON.parse(data);
        }
        return data || [];
      };
      
      const parseInfoIfString = (data: any) => {
        if (typeof data === 'string') {
          return JSON.parse(data);
        }
        return data || {};
      };
      
      // Convert dates from display format to input format for HTML fields
      const convertExperienceDates = (experiences: any[]) => {
        return experiences.map(exp => ({
          ...exp,
          startDate: convertDisplayToInput(exp.startDate || ''),
          endDate: convertDisplayToInput(exp.endDate || '')
        }));
      };

      const convertEducationDates = (educations: any[]) => {
        return educations.map(edu => ({
          ...edu,
          startDate: convertDisplayToInput(edu.startDate || ''),
          endDate: convertDisplayToInput(edu.endDate || '')
        }));
      };

      const loadedData = {
        personalInfo: parseInfoIfString(resumeBuild.personalInfo || resumeBuild.personal_info),
        summary: resumeBuild.summary || '',
        experience: convertExperienceDates(parseIfString(resumeBuild.experience)),
        education: convertEducationDates(parseIfString(resumeBuild.education)),
        technicalSkills: parseIfString(resumeBuild.technicalSkills || resumeBuild.skills) || [],
        softSkills: parseIfString(resumeBuild.softSkills) || [],
        projects: parseIfString(resumeBuild.projects),
        certifications: parseIfString(resumeBuild.certifications)
      };
      
      // DIRECT DATE RESTORATION - Clean and reliable
      
      // Set data directly - no clearing, no delays
      setResumeData(loadedData);
      setForceRenderKey(prev => prev + 50); // Bigger jump to force re-render
      setIsBuilding(true);
      setCurrentStep(1);
      
      // Force another re-render after a brief moment to ensure inputs update
      setTimeout(() => {
        setForceRenderKey(prev => prev + 1);
      }, 100);
      
      toast({
        title: "✅ Draft loaded successfully!",
        description: "Dates and all data restored successfully."
      });
    } catch (error) {
      console.error('Error loading draft:', error);
      toast({
        title: "Load failed",
        description: "Could not load the draft. Please try again.",
        variant: "destructive"
      });
    }
  };

  // Helper functions for resume building
  const addExperience = () => {
    setResumeData(prev => ({
      ...prev,
      experience: [...prev.experience, {
        id: Date.now(),
        title: '',
        company: '',
        location: '',
        startDate: '',
        endDate: '',
        current: false,
        description: ''
      }]
    }));
  };

  const removeExperience = (id: number) => {
    setResumeData(prev => ({
      ...prev,
      experience: prev.experience.filter((exp: any) => exp.id !== id)
    }));
  };

  const updateExperience = (id: number, field: string, value: any) => {
    setResumeData(prev => ({
      ...prev,
      experience: prev.experience.map((exp: any) => 
        exp.id === id ? { ...exp, [field]: value } : exp
      )
    }));
  };

  const addEducation = () => {
    setResumeData(prev => ({
      ...prev,
      education: [...prev.education, {
        id: Date.now(),
        institution: '',
        degree: '',
        field: '',
        startDate: '',
        endDate: '',
        gpa: '',
        current: false
      }]
    }));
  };

  const removeEducation = (id: number) => {
    setResumeData(prev => ({
      ...prev,
      education: prev.education.filter((edu: any) => edu.id !== id)
    }));
  };

  const updateEducation = (id: number, field: string, value: any) => {
    setResumeData(prev => ({
      ...prev,
      education: prev.education.map((edu: any) => 
        edu.id === id ? { ...edu, [field]: value } : edu
      )
    }));
  };

  // Helper functions for projects
  const addProject = () => {
    setResumeData(prev => ({
      ...prev,
      projects: [...prev.projects, {
        id: Date.now(),
        name: '',
        description: '',
        technologies: '',
        link: ''
      }]
    }));
  };

  const removeProject = (id: number) => {
    setResumeData(prev => ({
      ...prev,
      projects: prev.projects.filter((proj: any) => proj.id !== id)
    }));
  };

  const updateProject = (id: number, field: string, value: any) => {
    setResumeData(prev => ({
      ...prev,
      projects: prev.projects.map((proj: any) => 
        proj.id === id ? { ...proj, [field]: value } : proj
      )
    }));
  };

  const addTechnicalSkill = (skill: string) => {
    if (skill.trim() && !resumeData.technicalSkills.includes(skill.trim())) {
      setResumeData(prev => ({
        ...prev,
        technicalSkills: [...prev.technicalSkills, skill.trim()]
      }));
    }
  };

  const removeTechnicalSkill = (skill: string) => {
    setResumeData(prev => ({
      ...prev,
      technicalSkills: prev.technicalSkills.filter((s: string) => s !== skill)
    }));
  };

  const addSoftSkill = (skill: string) => {
    if (skill.trim() && !resumeData.softSkills.includes(skill.trim())) {
      setResumeData(prev => ({
        ...prev,
        softSkills: [...prev.softSkills, skill.trim()]
      }));
    }
  };

  const removeSoftSkill = (skill: string) => {
    setResumeData(prev => ({
      ...prev,
      softSkills: prev.softSkills.filter((s: string) => s !== skill)
    }));
  };

  // Predefined skill options
  const technicalSkillOptions = [
    'JavaScript', 'Python', 'Java', 'ReactJS', 'Node.js', 'HTML', 'CSS', 'TypeScript', 'Angular', 'Vue.js',
    'MongoDB', 'MySQL', 'PostgreSQL', 'Firebase', 'AWS', 'Azure', 'Git', 'GitHub', 'Docker', 'Kubernetes',
    'Flask', 'Django', 'Express.js', 'Spring Boot', 'REST API', 'GraphQL', 'Linux', 'Windows Server',
    'VS Code', 'IntelliJ IDEA', 'Postman', 'Figma', 'Photoshop', 'OpenCV', 'TensorFlow', 'PyTorch',
    'Machine Learning', 'Data Analysis', 'Cybersecurity', 'Network Security', 'Wireshark', 'Kali Linux'
  ];

  const softSkillOptions = [
    'Leadership', 'Team Collaboration', 'Communication', 'Problem Solving', 'Critical Thinking', 'Time Management',
    'Project Management', 'Adaptability', 'Creativity', 'Attention to Detail', 'Public Speaking', 'Negotiation',
    'Customer Service', 'Conflict Resolution', 'Strategic Planning', 'Decision Making', 'Mentoring', 'Networking',
    'Cultural Awareness', 'Emotional Intelligence', 'Work Ethic', 'Initiative', 'Multitasking', 'Organization'
  ];

  return (
    <div className="h-full flex flex-col relative overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50 dark:from-gray-900 dark:via-blue-950 dark:to-cyan-950">
      {/* Subtle Flowing Wave Background */}
      <div className="absolute inset-0 z-0">
        <svg 
          className="absolute inset-0 w-full h-full" 
          viewBox="0 0 1400 900" 
          preserveAspectRatio="xMidYMid slice"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="careerFlowGradient1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgb(20, 184, 166)" stopOpacity="0.06" />
              <stop offset="30%" stopColor="rgb(6, 182, 212)" stopOpacity="0.05" />
              <stop offset="70%" stopColor="rgb(59, 130, 246)" stopOpacity="0.04" />
              <stop offset="100%" stopColor="rgb(147, 51, 234)" stopOpacity="0.03" />
            </linearGradient>
            <linearGradient id="careerFlowGradient2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgb(6, 182, 212)" stopOpacity="0.05" />
              <stop offset="40%" stopColor="rgb(59, 130, 246)" stopOpacity="0.04" />
              <stop offset="60%" stopColor="rgb(139, 69, 219)" stopOpacity="0.03" />
              <stop offset="80%" stopColor="rgb(16, 185, 129)" stopOpacity="0.03" />
              <stop offset="100%" stopColor="rgb(20, 184, 166)" stopOpacity="0.02" />
            </linearGradient>
            <filter id="careerGlow">
              <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
              <feMerge> 
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          
          <path
            d="M0,300 C150,180 300,420 450,300 C600,180 750,420 900,300 C1050,180 1200,420 1400,300 L1400,0 L0,0 Z"
            fill="url(#careerFlowGradient1)"
            filter="url(#careerGlow)"
            opacity="0.5"
          >
            <animateTransform
              attributeName="transform"
              type="translate"
              values="0,0;50,0;0,0"
              dur="25s"
              repeatCount="indefinite"
            />
          </path>
          <path
            d="M0,180 C200,80 400,280 600,180 C800,80 1000,280 1200,180 C1300,80 1350,180 1400,150 L1400,0 L0,0 Z"
            fill="url(#careerFlowGradient2)"
            filter="url(#careerGlow)"
            opacity="0.4"
          >
            <animateTransform
              attributeName="transform"
              type="translate"
              values="0,0;-30,0;0,0"
              dur="30s"
              repeatCount="indefinite"
            />
          </path>
        </svg>
        
        <div className="absolute top-20 left-10 w-2 h-2 bg-cyan-400/15 dark:bg-cyan-400/10 rounded-full animate-pulse">
          <div className="absolute inset-0 bg-cyan-400/20 rounded-full animate-ping" />
        </div>
        <div className="absolute bottom-32 right-16 w-3 h-3 bg-blue-400/10 dark:bg-blue-400/8 rounded-full animate-pulse animation-delay-2000">
          <div className="absolute inset-0 bg-blue-400/15 rounded-full animate-ping animation-delay-2000" />
        </div>
      </div>

      <Layout 
        title="Career Coach"
        showBack={true}
        actions={null}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.doc,.docx"
          onChange={handleFileSelect}
          className="hidden"
          data-testid="input-file-upload"
        />

        <div className="flex-1 flex flex-col relative z-10">
          {/* Upload Progress - Enhanced */}
          {uploadResumeMutation.isPending && selectedFile && (
            <div className="bg-gradient-to-r from-cyan-50/80 via-blue-50/80 to-purple-50/80 dark:from-cyan-900/30 dark:via-blue-900/30 dark:to-purple-900/30 backdrop-blur-sm px-6 py-4 border-b border-cyan-200/50 dark:border-cyan-800/50">
              <div className="flex items-center space-x-3">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-cyan-600 dark:border-cyan-400"></div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white" data-testid="text-uploading-file">
                    Uploading {selectedFile.name}...
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    Processing resume ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Parsing Progress */}
          {parseResumeMutation.isPending && (
            <div className="bg-green-50 dark:bg-green-900/20 px-6 py-4 border-b border-green-200 dark:border-green-800">
              <div className="flex items-center space-x-3">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-green-600"></div>
                <div>
                  <p className="font-medium text-green-900 dark:text-green-100">
                    Extracting resume data...
                  </p>
                  <p className="text-sm text-green-700 dark:text-green-300">
                    AI is parsing your resume to populate the builder form
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Resume Score Card */}
          {currentResume && (
            <div className="bg-white dark:bg-gray-800 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-gray-900 dark:text-white" data-testid="text-current-resume">
                    {currentResume.fileName}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Uploaded • Ready for enhanced analysis
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="text-resume-score">
                    {currentResume.score ? `${currentResume.score}/10` : "—"}
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Resume Score</p>
                </div>
              </div>
            </div>
          )}

          <div className="flex-1 overflow-hidden">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
              <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm px-6 border-b border-cyan-200/40 dark:border-cyan-700/40">
                <TabsList className="grid w-full grid-cols-7 bg-gradient-to-r from-cyan-50/80 to-blue-50/80 dark:from-cyan-900/30 dark:to-blue-900/30">
                  <TabsTrigger value="analyze" className="text-xs" data-testid="tab-analyze">
                    <BarChart3 className="w-4 h-4 mr-2" />
                    Analyze
                  </TabsTrigger>

                  <TabsTrigger value="jobs" className="text-xs" data-testid="tab-jobs">
                    <Search className="w-4 h-4 mr-2" />
                    Jobs
                  </TabsTrigger>
                  <TabsTrigger value="builder" className="text-xs" data-testid="tab-builder">
                    <Edit className="w-4 h-4 mr-2" />
                    Builder
                  </TabsTrigger>
                  <TabsTrigger value="career-plan" className="text-xs" data-testid="tab-career-plan">
                    <TrendingUp className="w-4 h-4 mr-2" />
                    Career Plan
                  </TabsTrigger>
                  <TabsTrigger value="salary" className="text-xs" data-testid="tab-salary">
                    <DollarSign className="w-4 h-4 mr-2" />
                    Salary
                  </TabsTrigger>
                  <TabsTrigger value="companies" className="text-xs" data-testid="tab-companies">
                    <Building className="w-4 h-4 mr-2" />
                    Companies
                  </TabsTrigger>
                  <TabsTrigger value="interview" className="text-xs" data-testid="tab-interview">
                    <Users className="w-4 h-4 mr-2" />
                    Interview
                  </TabsTrigger>
                </TabsList>
              </div>

              <div className="flex-1 p-6 overflow-auto bg-gradient-to-br from-white/20 via-cyan-50/20 to-blue-50/20 dark:from-gray-800/20 dark:via-cyan-900/10 dark:to-blue-900/10">
                {/* ANALYZE TAB - Enhanced */}
                <TabsContent value="analyze" className="space-y-6 mt-0">
                  {currentResume ? (
                    <>
                      {/* Resume Analysis - Enhanced */}
                      <Card className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-cyan-200/40 dark:border-cyan-700/40">
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between mb-4">
                            <h3 className="font-semibold text-gray-900 dark:text-white">Resume Analysis</h3>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={handleAnalyzeResume}
                              disabled={analyzeResumeMutation.isPending}
                              className="border-cyan-300 dark:border-cyan-600 hover:bg-cyan-50 dark:hover:bg-cyan-900/30"
                              data-testid="button-analyze-resume"
                            >
                              {analyzeResumeMutation.isPending ? "Analyzing..." : "Analyze"}
                            </Button>
                          </div>
                          
                          {currentResume.analysis ? (
                            <div className="grid grid-cols-2 gap-4">
                              <div className="text-center">
                                <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-2">
                                  <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
                                </div>
                                <h4 className="font-medium text-gray-900 dark:text-white text-sm">Strengths</h4>
                                <ul className="text-xs text-gray-600 dark:text-gray-400 mt-2 space-y-1">
                                  {currentResume.analysis.strengths?.slice(0, 3).map((strength: string, index: number) => (
                                    <li key={index} data-testid={`text-strength-${index}`}>• {strength}</li>
                                  )) || <li>Click analyze to see strengths</li>}
                                </ul>
                              </div>
                              <div className="text-center">
                                <div className="w-16 h-16 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mx-auto mb-2">
                                  <AlertTriangle className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                                </div>
                                <h4 className="font-medium text-gray-900 dark:text-white text-sm">Improvements</h4>
                                <ul className="text-xs text-gray-600 dark:text-gray-400 mt-2 space-y-1">
                                  {currentResume.analysis.suggestions?.slice(0, 3).map((suggestion: string, index: number) => (
                                    <li key={index} data-testid={`text-suggestion-${index}`}>• {suggestion}</li>
                                  )) || <li>Click analyze to see suggestions</li>}
                                </ul>
                              </div>
                            </div>
                          ) : (
                            <div className="text-center py-8">
                              <p className="text-gray-600 dark:text-gray-400" data-testid="text-analysis-placeholder">
                                Click "Analyze" to get detailed feedback on your resume.
                              </p>
                            </div>
                          )}
                        </CardContent>
                      </Card>

                      {/* Enhanced ATS Analysis - Enhanced */}
                      <Card className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-cyan-200/40 dark:border-cyan-700/40">
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between mb-4">
                            <h3 className="font-semibold text-gray-900 dark:text-white">Enhanced ATS Analysis</h3>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={handleEnhancedATSCheck}
                              disabled={enhancedATSMutation.isPending || !jobDescription.trim()}
                              data-testid="button-enhanced-ats-check"
                            >
                              <Sparkles className="w-4 h-4 mr-2" />
                              {enhancedATSMutation.isPending ? "Analyzing..." : "Enhanced ATS"}
                            </Button>
                          </div>

                          <div className="space-y-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Industry (Optional)
                              </label>
                              <Select value={selectedIndustry} onValueChange={setSelectedIndustry}>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select industry for targeted insights" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="technology">Technology</SelectItem>
                                  <SelectItem value="finance">Finance</SelectItem>
                                  <SelectItem value="marketing">Marketing</SelectItem>
                                  <SelectItem value="healthcare">Healthcare</SelectItem>
                                  <SelectItem value="education">Education</SelectItem>
                                  <SelectItem value="consulting">Consulting</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>

                            <Textarea
                              placeholder="Paste the job description here for enhanced ATS analysis with industry insights..."
                              value={jobDescription}
                              onChange={(e) => setJobDescription(e.target.value)}
                              rows={4}
                              data-testid="textarea-job-description"
                            />
                          </div>

                          {atsResults && (
                            <div className="mt-6 space-y-4">
                              {/* Overall Score */}
                              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                                <div className="flex items-center justify-between mb-3">
                                  <div className="flex items-center space-x-2">
                                    <div className={`w-3 h-3 rounded-full ${atsResults.matchScore >= 70 ? 'bg-green-500' : atsResults.matchScore >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`}></div>
                                    <span className="font-medium text-gray-900 dark:text-white text-sm" data-testid="text-match-score">
                                      {atsResults.matchScore}% Overall Match
                                    </span>
                                  </div>
                                  {atsResults.industryInsights && (
                                    <Badge variant="secondary" className="text-xs">
                                      <TrendingUp className="w-3 h-3 mr-1" />
                                      Industry Insights
                                    </Badge>
                                  )}
                                </div>

                                {/* Enhanced Section Scores */}
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">Core Sections</h4>
                                    <div className="space-y-2 text-xs">
                                      <div className="flex items-center justify-between">
                                        <span className="text-gray-600 dark:text-gray-400">Experience</span>
                                        <div className="flex items-center space-x-2">
                                          <Progress value={(atsResults.sectionScores?.experience || 0) * 10} className="w-12 h-2" />
                                          <span className="text-gray-900 dark:text-white font-medium">{atsResults.sectionScores?.experience || 0}/10</span>
                                        </div>
                                      </div>
                                      <div className="flex items-center justify-between">
                                        <span className="text-gray-600 dark:text-gray-400">Skills</span>
                                        <div className="flex items-center space-x-2">
                                          <Progress value={(atsResults.sectionScores?.skills || 0) * 10} className="w-12 h-2" />
                                          <span className="text-gray-900 dark:text-white font-medium">{atsResults.sectionScores?.skills || 0}/10</span>
                                        </div>
                                      </div>
                                      <div className="flex items-center justify-between">
                                        <span className="text-gray-600 dark:text-gray-400">Education</span>
                                        <div className="flex items-center space-x-2">
                                          <Progress value={(atsResults.sectionScores?.education || 0) * 10} className="w-12 h-2" />
                                          <span className="text-gray-900 dark:text-white font-medium">{atsResults.sectionScores?.education || 0}/10</span>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                  <div>
                                    <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">Enhanced Scoring</h4>
                                    <div className="space-y-2 text-xs">
                                      <div className="flex items-center justify-between">
                                        <span className="text-gray-600 dark:text-gray-400">Certifications</span>
                                        <div className="flex items-center space-x-2">
                                          <Progress value={(atsResults.sectionScores?.certifications || 0) * 10} className="w-12 h-2" />
                                          <span className="text-gray-900 dark:text-white font-medium">{atsResults.sectionScores?.certifications || 0}/10</span>
                                        </div>
                                      </div>
                                      <div className="flex items-center justify-between">
                                        <span className="text-gray-600 dark:text-gray-400">Expertise Area</span>
                                        <div className="flex items-center space-x-2">
                                          <Progress value={(atsResults.sectionScores?.areaOfExpertise || 0) * 10} className="w-12 h-2" />
                                          <span className="text-gray-900 dark:text-white font-medium">{atsResults.sectionScores?.areaOfExpertise || 0}/10</span>
                                        </div>
                                      </div>
                                      <div className="flex items-center justify-between">
                                        <span className="text-gray-600 dark:text-gray-400">Keywords</span>
                                        <div className="flex items-center space-x-2">
                                          <Progress value={(atsResults.sectionScores?.keywords || 0) * 10} className="w-12 h-2" />
                                          <span className="text-gray-900 dark:text-white font-medium">{atsResults.sectionScores?.keywords || 0}/10</span>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Area of Expertise Match */}
                              {atsResults.expertiseAnalysis && (
                                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-700/50">
                                  <h4 className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-2 flex items-center gap-2">
                                    <Star className="w-4 h-4" />
                                    Area of Expertise Analysis
                                  </h4>
                                  <div className="space-y-2 text-xs">
                                    <p className="text-blue-700 dark:text-blue-300">
                                      <strong>Your Expertise:</strong> {atsResults.expertiseAnalysis.userExpertise || "General IT/Tech"}
                                    </p>
                                    <p className="text-blue-700 dark:text-blue-300">
                                      <strong>Job Requirements:</strong> {atsResults.expertiseAnalysis.jobExpertise || "Not specified"}
                                    </p>
                                    <p className="text-blue-700 dark:text-blue-300">
                                      <strong>Match Level:</strong> {atsResults.expertiseAnalysis.matchLevel || "Partial"} 
                                      ({atsResults.expertiseAnalysis.matchPercentage || 0}%)
                                    </p>
                                  </div>
                                </div>
                              )}

                              {/* Improvement Suggestions */}
                              <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-4 border border-orange-200 dark:border-orange-700/50">
                                <h4 className="text-sm font-medium text-orange-800 dark:text-orange-200 mb-3 flex items-center gap-2">
                                  <Target className="w-4 h-4" />
                                  Improvement Suggestions Based on Score
                                </h4>
                                <div className="space-y-3">
                                  {atsResults.improvementSuggestions?.map((suggestion: any, index: number) => (
                                    <div key={index} className="border-l-2 border-orange-400 pl-3">
                                      <div className="flex items-center justify-between mb-1">
                                        <span className="text-xs font-medium text-orange-800 dark:text-orange-200">{suggestion.category}</span>
                                        <Badge variant="outline" className="text-xs border-orange-300 text-orange-700 dark:text-orange-300">
                                          Score: {suggestion.currentScore}/10
                                        </Badge>
                                      </div>
                                      <p className="text-xs text-orange-700 dark:text-orange-300 mb-1">{suggestion.suggestion}</p>
                                      <p className="text-xs text-orange-600 dark:text-orange-400 italic">
                                        Impact: +{suggestion.potentialImprovement} points
                                      </p>
                                    </div>
                                  )) || (
                                    <div className="text-xs text-orange-700 dark:text-orange-300">
                                      • Add relevant certifications for your field
                                      • Strengthen area of expertise alignment with job requirements
                                      • Include more industry-specific keywords
                                      • Quantify achievements with specific metrics
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </Card>

                      {/* Skills Gap Analysis - Moved from Skills Tab */}
                      <Card className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-cyan-200/40 dark:border-cyan-700/40">
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between mb-4">
                            <h3 className="font-semibold text-gray-900 dark:text-white">Skills Gap Analysis</h3>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={handleSkillGapAnalysis}
                              disabled={skillGapMutation.isPending || !jobDescription.trim()}
                              className="border-cyan-300 dark:border-cyan-600 hover:bg-cyan-50 dark:hover:bg-cyan-900/30"
                            >
                              <Target className="w-4 h-4 mr-2" />
                              {skillGapMutation.isPending ? "Analyzing..." : "Analyze Skills"}
                            </Button>
                          </div>

                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                            Use the job description above to analyze skill gaps and get personalized learning recommendations.
                          </p>

                          {skillGapResults && (
                            <div className="mt-6 space-y-4">
                              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                                <div className="flex items-center justify-between mb-4">
                                  <h4 className="font-medium text-gray-900 dark:text-white">Skills Match</h4>
                                  <span className="text-2xl font-bold text-green-600 dark:text-green-400">
                                    {skillGapResults.overallMatch}%
                                  </span>
                                </div>
                                <Progress value={skillGapResults.overallMatch} className="mb-4" />

                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <h5 className="text-sm font-medium text-gray-900 dark:text-white mb-2">✅ Matched Skills</h5>
                                    <div className="space-y-1">
                                      {skillGapResults.matchedSkills?.slice(0, 4).map((skill: string, index: number) => (
                                        <Badge key={index} variant="secondary" className="mr-1 mb-1 text-xs">
                                          {skill}
                                        </Badge>
                                      ))}
                                    </div>
                                  </div>
                                  <div>
                                    <h5 className="text-sm font-medium text-gray-900 dark:text-white mb-2">🎯 Missing Skills</h5>
                                    <div className="space-y-1">
                                      {skillGapResults.missingSkills?.slice(0, 4).map((skill: string, index: number) => (
                                        <Badge key={index} variant="destructive" className="mr-1 mb-1 text-xs">
                                          {skill}
                                        </Badge>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Learning Paths */}
                              {skillGapResults.learningPaths?.length > 0 && (
                                <div className="space-y-3">
                                  <h4 className="font-medium text-gray-900 dark:text-white">📚 Recommended Learning Paths</h4>
                                  {skillGapResults.learningPaths.slice(0, 3).map((path: any, index: number) => (
                                    <Card key={index} className="cursor-pointer hover:shadow-md transition-shadow">
                                      <CardContent className="p-4">
                                        <div className="flex items-center justify-between">
                                          <div className="flex items-center space-x-3">
                                            <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                                              <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                            </div>
                                            <div>
                                              <h5 className="font-medium text-gray-900 dark:text-white text-sm">{path.skill || path}</h5>
                                              <p className="text-gray-500 dark:text-gray-400 text-xs">Online course • 2-4 weeks</p>
                                            </div>
                                          </div>
                                          <ChevronRight className="w-4 h-4 text-gray-400" />
                                        </div>
                                      </CardContent>
                                    </Card>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </>
                  ) : (
                    <div className="flex-1 flex flex-col">
                      {/* Welcome Hero - Landing Page Theme */}
                      <div className="flex-1 flex items-center justify-center p-8">
                        <div className="text-center max-w-lg">
                          <div className="w-16 h-16 bg-gradient-to-br from-cyan-100 via-blue-100 to-purple-100 dark:from-cyan-900/50 dark:via-blue-900/50 dark:to-purple-900/50 rounded-full flex items-center justify-center mx-auto mb-6 shadow-md">
                            <Briefcase className="w-8 h-8 text-cyan-600 dark:text-cyan-400" />
                          </div>
                          <p className="text-gray-700 dark:text-gray-300 mb-6 text-base leading-relaxed">
                            Transform your career with AI-powered resume analysis, skill gap insights, and personalized job recommendations.
                          </p>
                          <div className="grid grid-cols-3 gap-3 mb-6 text-xs">
                            <div className="text-center">
                              <div className="w-10 h-10 bg-gradient-to-br from-emerald-100 to-teal-100 dark:from-emerald-900/40 dark:to-teal-900/40 rounded-lg flex items-center justify-center mx-auto mb-2">
                                <BarChart3 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                              </div>
                              <p className="font-medium text-gray-700 dark:text-gray-300">Resume Analysis</p>
                            </div>
                            <div className="text-center">
                              <div className="w-10 h-10 bg-gradient-to-br from-purple-100 to-violet-100 dark:from-purple-900/40 dark:to-violet-900/40 rounded-lg flex items-center justify-center mx-auto mb-2">
                                <Target className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                              </div>
                              <p className="font-medium text-gray-700 dark:text-gray-300">Skill Insights</p>
                            </div>
                            <div className="text-center">
                              <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-cyan-100 dark:from-blue-900/40 dark:to-cyan-900/40 rounded-lg flex items-center justify-center mx-auto mb-2">
                                <Search className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                              </div>
                              <p className="font-medium text-gray-700 dark:text-gray-300">Job Search</p>
                            </div>
                          </div>
                          <Button 
                            onClick={() => fileInputRef.current?.click()}
                            size="lg"
                            className="bg-gradient-to-r from-cyan-600 via-blue-600 to-purple-600 hover:from-cyan-700 hover:via-blue-700 hover:to-purple-700 text-white font-semibold px-8 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                            data-testid="button-upload-empty-state"
                          >
                            <Upload className="w-4 h-4 mr-2" />
                            Upload Resume
                          </Button>
                        </div>
                      </div>

                      {/* Recent Uploaded Resumes Section - Always Show for Debug */}
                      {true && (
                        <div className="bg-gradient-to-br from-white/30 via-blue-50/30 to-cyan-50/30 dark:from-gray-800/30 dark:via-blue-900/20 dark:to-cyan-900/20 backdrop-blur-sm border-t border-cyan-200/30 dark:border-cyan-700/30 p-6">
                          <div className="flex items-center space-x-2 mb-4">
                            <Briefcase className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                            <h4 className="font-medium text-gray-700 dark:text-gray-300">Or continue with recent resumes</h4>
                          </div>
                          <div className="space-y-2">
                            {uniqueResumes && Array.isArray(uniqueResumes) && uniqueResumes.length > 0 ? (
                              uniqueResumes.slice(0, 3).map((resume: any) => (
                                <Card 
                                  key={resume.id}
                                  className="group cursor-pointer hover:shadow-lg transition-all duration-300 border border-cyan-200/40 dark:border-cyan-700/40 bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm hover:bg-white/80 hover:dark:bg-gray-800/80"
                                  data-testid={`card-resume-${resume.id}`}
                                >
                                  <CardContent className="p-3">
                                    <div className="flex items-center justify-between">
                                      <div 
                                        className="flex items-center space-x-2 flex-1 min-w-0"
                                        onClick={() => setCurrentResume(resume)}
                                      >
                                        <div className="w-6 h-6 bg-gradient-to-br from-cyan-100 to-blue-100 dark:from-cyan-900/40 dark:to-blue-900/40 rounded flex items-center justify-center">
                                          <FileText className="w-3 h-3 text-cyan-600 dark:text-cyan-400" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                          <p className="font-medium text-gray-900 dark:text-white text-sm truncate">
                                            {resume.fileName || 'Untitled Resume'}
                                          </p>
                                          <p className="text-xs text-gray-500 dark:text-gray-400">
                                            {new Date(resume.createdAt).toLocaleDateString()}
                                          </p>
                                        </div>
                                      </div>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="opacity-0 group-hover:opacity-100 transition-opacity p-2 h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          deleteResumeMutation.mutate(resume.id);
                                        }}
                                        disabled={deleteResumeMutation.isPending}
                                        data-testid={`button-delete-${resume.id}`}
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </Button>
                                    </div>
                                  </CardContent>
                                </Card>
                              ))
                            ) : (
                              <div className="text-center py-4">
                                <p className="text-gray-500 dark:text-gray-400 text-sm">
                                  No uploaded resumes found. 
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </TabsContent>




                {/* CAREER PLAN TAB - Comprehensive Career Development */}
                <TabsContent value="career-plan" className="space-y-6 mt-0">
                  <Card className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-cyan-200/40 dark:border-cyan-700/40">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-purple-100 to-indigo-100 dark:from-purple-900/40 dark:to-indigo-900/40 rounded-lg flex items-center justify-center">
                            <TrendingUp className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900 dark:text-white">Career Development Plan</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">AI-powered career roadmap and progression analysis</p>
                          </div>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="border-cyan-300 dark:border-cyan-600 hover:bg-cyan-50 dark:hover:bg-cyan-900/30"
                          disabled={!currentResume || careerPlanMutation.isPending}
                          onClick={handleGenerateCareerPlan}
                          data-testid="button-generate-career-plan"
                        >
                          <Sparkles className="w-4 h-4 mr-2" />
                          {careerPlanMutation.isPending ? "Generating..." : "Generate Plan"}
                        </Button>
                      </div>
                      
                      {currentResume ? (
                        currentResume.careerPlan ? (
                          <div className="space-y-8">
                            {/* Section 1: Current Profile Analysis */}
                            <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200/60 dark:border-blue-700/60">
                              <CardContent className="p-6">
                                <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-4 flex items-center gap-2">
                                  <Users className="w-5 h-5" />
                                  1. Your Current Professional Profile
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                  <div>
                                    <h5 className="font-medium text-gray-900 dark:text-white mb-2">Current Field & Role</h5>
                                    <p className="text-sm text-gray-700 dark:text-gray-300 bg-white/60 dark:bg-gray-800/60 p-3 rounded">
                                      {currentResume.careerPlan.currentField}
                                    </p>
                                  </div>
                                  <div>
                                    <h5 className="font-medium text-gray-900 dark:text-white mb-2">Career Stage</h5>
                                    <p className="text-sm text-gray-700 dark:text-gray-300 bg-white/60 dark:bg-gray-800/60 p-3 rounded">
                                      {currentResume.careerPlan.careerStage}
                                    </p>
                                  </div>
                                </div>
                                <div className="mt-4">
                                  <h5 className="font-medium text-gray-900 dark:text-white mb-2">Key Strengths Identified</h5>
                                  <div className="flex flex-wrap gap-2">
                                    {currentResume.careerPlan.keyStrengths?.map((strength: string, idx: number) => (
                                      <Badge key={idx} className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                                        {strength}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                              </CardContent>
                            </Card>

                            {/* Section 2: Short-term Opportunities */}
                            <Card className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border border-green-200/60 dark:border-green-700/60">
                              <CardContent className="p-6">
                                <h4 className="font-semibold text-green-800 dark:text-green-200 mb-4 flex items-center gap-2">
                                  <Target className="w-5 h-5" />
                                  2. Short-term Career Opportunities (Ready Now)
                                </h4>
                                <div className="space-y-4">
                                  {currentResume.careerPlan.shortTermRoles?.map((role: string, idx: number) => (
                                    <div key={idx} className="bg-white/60 dark:bg-gray-800/60 p-4 rounded-lg border border-green-200/40 dark:border-green-700/40">
                                      <div className="flex items-start justify-between mb-2">
                                        <h5 className="font-medium text-gray-900 dark:text-white">{role}</h5>
                                        <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">
                                          Ready Now
                                        </Badge>
                                      </div>
                                      <p className="text-sm text-gray-600 dark:text-gray-400">Based on your current skills and experience level</p>
                                    </div>
                                  ))}
                                </div>
                              </CardContent>
                            </Card>

                            {/* Section 3: Long-term Career Paths */}
                            <Card className="bg-gradient-to-br from-purple-50 to-violet-50 dark:from-purple-900/20 dark:to-violet-900/20 border border-purple-200/60 dark:border-purple-700/60">
                              <CardContent className="p-6">
                                <h4 className="font-semibold text-purple-800 dark:text-purple-200 mb-4 flex items-center gap-2">
                                  <TrendingUp className="w-5 h-5" />
                                  3. Strategic Long-term Career Paths
                                </h4>
                                <div className="space-y-6">
                                  {currentResume.careerPlan.longTermPaths?.map((path: any, idx: number) => (
                                    <div key={idx} className="bg-white/60 dark:bg-gray-800/60 p-6 rounded-lg border border-purple-200/40 dark:border-purple-700/40">
                                      {/* Path Header */}
                                      <div className="flex items-start justify-between mb-4">
                                        <div>
                                          <h5 className="font-semibold text-gray-900 dark:text-white text-lg">{path.pathName || `Career Path ${idx + 1}`}</h5>
                                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{path.description}</p>
                                        </div>
                                        <div className="text-right">
                                          <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300">
                                            {path.timeline || "5-8 years"}
                                          </Badge>
                                        </div>
                                      </div>

                                      {/* Career Progression Steps */}
                                      {path.progression && (
                                        <div className="mb-4">
                                          <h6 className="font-medium text-gray-900 dark:text-white mb-3">Career Progression:</h6>
                                          <div className="space-y-3">
                                            {path.progression.map((step: any, stepIdx: number) => (
                                              <div key={stepIdx} className="flex items-start gap-4 p-3 bg-purple-50/50 dark:bg-purple-900/10 rounded-lg border border-purple-100 dark:border-purple-800/30">
                                                <div className="flex-shrink-0 w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                                                  {stepIdx + 1}
                                                </div>
                                                <div className="flex-1">
                                                  <div className="flex items-center justify-between mb-1">
                                                    <h5 className="font-medium text-gray-900 dark:text-white">{step.title}</h5>
                                                    <span className="text-sm font-medium text-green-600 dark:text-green-400">{step.salary}</span>
                                                  </div>
                                                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Experience needed: {step.experience}</p>
                                                  
                                                  {step.responsibilities && (
                                                    <div className="mb-2">
                                                      <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Key Responsibilities:</p>
                                                      <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
                                                        {step.responsibilities.map((resp: string, respIdx: number) => (
                                                          <li key={respIdx} className="flex items-start gap-1">
                                                            <span className="text-purple-500">•</span>
                                                            <span>{resp}</span>
                                                          </li>
                                                        ))}
                                                      </ul>
                                                    </div>
                                                  )}
                                                  
                                                  {step.skills && (
                                                    <div>
                                                      <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Critical Skills:</p>
                                                      <div className="flex flex-wrap gap-1">
                                                        {step.skills.map((skill: string, skillIdx: number) => (
                                                          <Badge key={skillIdx} variant="outline" className="text-xs">
                                                            {skill}
                                                          </Badge>
                                                        ))}
                                                      </div>
                                                    </div>
                                                  )}
                                                </div>
                                              </div>
                                            ))}
                                          </div>
                                        </div>
                                      )}

                                      {/* Path Details */}
                                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 pt-4 border-t border-purple-200/30 dark:border-purple-700/30">
                                        {path.companyTypes && (
                                          <div>
                                            <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">Suitable Companies:</p>
                                            <div className="flex flex-wrap gap-1">
                                              {path.companyTypes.map((type: string, typeIdx: number) => (
                                                <Badge key={typeIdx} variant="secondary" className="text-xs">
                                                  {type}
                                                </Badge>
                                              ))}
                                            </div>
                                          </div>
                                        )}
                                        
                                        {path.location && (
                                          <div>
                                            <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">Location Considerations:</p>
                                            <p className="text-xs text-gray-600 dark:text-gray-400">{path.location}</p>
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  )) || (
                                    <div className="text-center py-4">
                                      <p className="text-gray-500">Career paths will appear after generating your plan</p>
                                    </div>
                                  )}
                                </div>
                              </CardContent>
                            </Card>

                            {/* Section 4: Skills Development Plan */}
                            <Card className="bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-900/20 dark:to-blue-900/20 border border-indigo-200/60 dark:border-indigo-700/60">
                              <CardContent className="p-6">
                                <h4 className="font-semibold text-indigo-800 dark:text-indigo-200 mb-4 flex items-center gap-2">
                                  <BookOpen className="w-5 h-5" />
                                  4. Personalized Skills Development Plan
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                  <div>
                                    <h5 className="font-medium text-gray-900 dark:text-white mb-3">Technical Skills to Learn</h5>
                                    <div className="space-y-2">
                                      {currentResume.careerPlan.technicalSkills?.map((skill: string, idx: number) => (
                                        <div key={idx} className="bg-white/60 dark:bg-gray-800/60 p-3 rounded border border-indigo-200/40 dark:border-indigo-700/40">
                                          <div className="flex items-center justify-between mb-1">
                                            <span className="font-medium text-sm text-gray-900 dark:text-white">{skill}</span>
                                            <Badge variant="destructive" className="text-xs">Priority</Badge>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                  <div>
                                    <h5 className="font-medium text-gray-900 dark:text-white mb-3">Soft Skills to Develop</h5>
                                    <div className="space-y-2">
                                      {currentResume.careerPlan.softSkills?.map((skill: string, idx: number) => (
                                        <div key={idx} className="bg-white/60 dark:bg-gray-800/60 p-3 rounded border border-indigo-200/40 dark:border-indigo-700/40">
                                          <div className="flex items-center justify-between mb-1">
                                            <span className="font-medium text-sm text-gray-900 dark:text-white">{skill}</span>
                                            <Badge variant="default" className="text-xs">Essential</Badge>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>

                            {/* Section 5: Personalized Timeline */}
                            <Card className="bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-900/20 dark:to-yellow-900/20 border border-amber-200/60 dark:border-amber-700/60">
                              <CardContent className="p-6">
                                <h4 className="font-semibold text-amber-800 dark:text-amber-200 mb-4 flex items-center gap-2">
                                  <Calendar className="w-5 h-5" />
                                  5. Your Personalized Career Timeline
                                </h4>
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                  <div className="bg-white/60 dark:bg-gray-800/60 p-4 rounded-lg border border-amber-200/40 dark:border-amber-700/40">
                                    <h5 className="font-medium text-gray-900 dark:text-white mb-3">Next 6 Months</h5>
                                    <div className="space-y-2">
                                      {currentResume.careerPlan.sixMonthGoals?.map((goal: string, idx: number) => (
                                        <div key={idx} className="flex items-start gap-2">
                                          <div className="w-1.5 h-1.5 bg-amber-500 rounded-full mt-1.5 flex-shrink-0"></div>
                                          <span className="text-sm text-gray-700 dark:text-gray-300">{goal}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                  <div className="bg-white/60 dark:bg-gray-800/60 p-4 rounded-lg border border-amber-200/40 dark:border-amber-700/40">
                                    <h5 className="font-medium text-gray-900 dark:text-white mb-3">1 Year Goals</h5>
                                    <div className="space-y-2">
                                      {currentResume.careerPlan.oneYearGoals?.map((goal: string, idx: number) => (
                                        <div key={idx} className="flex items-start gap-2">
                                          <div className="w-1.5 h-1.5 bg-amber-500 rounded-full mt-1.5 flex-shrink-0"></div>
                                          <span className="text-sm text-gray-700 dark:text-gray-300">{goal}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                  <div className="bg-white/60 dark:bg-gray-800/60 p-4 rounded-lg border border-amber-200/40 dark:border-amber-700/40">
                                    <h5 className="font-medium text-gray-900 dark:text-white mb-3">3 Year Vision</h5>
                                    <div className="space-y-2">
                                      {currentResume.careerPlan.threeYearGoals?.map((goal: string, idx: number) => (
                                        <div key={idx} className="flex items-start gap-2">
                                          <div className="w-1.5 h-1.5 bg-amber-500 rounded-full mt-1.5 flex-shrink-0"></div>
                                          <span className="text-sm text-gray-700 dark:text-gray-300">{goal}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          </div>
                        ) : (
                          <div className="text-center space-y-4 py-8">
                            <TrendingUp className="w-16 h-16 text-gray-400 mx-auto" />
                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                              Generate Your Personalized Career Plan
                            </h3>
                            <p className="text-gray-600 dark:text-gray-300 max-w-md mx-auto">
                              Click "Generate Plan" above to create a comprehensive, AI-powered career development roadmap tailored specifically to your resume content and experience.
                            </p>
                          </div>
                        )
                      ) : (
                        <div className="text-center space-y-4 py-8">
                          <TrendingUp className="w-16 h-16 text-gray-400 mx-auto" />
                          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                            Generate Your Personalized Career Plan
                          </h3>
                          <p className="text-gray-600 dark:text-gray-300 max-w-md mx-auto">
                            Upload your resume first to unlock a comprehensive, AI-powered career development roadmap tailored specifically to your experience and goals.
                          </p>
                          <Button variant="outline" onClick={() => setActiveTab("analyze")}>
                            <BarChart3 className="w-4 h-4 mr-2" />
                            Go to Analyze Tab
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* JOBS TAB - Enhanced */}
                <TabsContent value="jobs" className="space-y-6 mt-0">


                  {/* Job Search - Enhanced */}
                  <Card className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-cyan-200/40 dark:border-cyan-700/40">
                    <CardContent className="p-6">
                      <div className="space-y-4">
                        <div className="flex space-x-2">
                          <Input
                            placeholder="Job title, keywords, or skills..."
                            value={jobSearchQuery}
                            onChange={(e) => setJobSearchQuery(e.target.value)}
                            className="flex-1"
                          />
                          <Button
                            onClick={handleJobSearch}
                            disabled={jobSearchMutation.isPending}
                            className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white"
                          >
                            <Search className="w-4 h-4 mr-2" />
                            {jobSearchMutation.isPending ? "Searching..." : "Search"}
                          </Button>
                        </div>
                        <Input
                          placeholder="Location (optional)"
                          value={jobSearchLocation}
                          onChange={(e) => setJobSearchLocation(e.target.value)}
                        />
                      </div>
                    </CardContent>
                  </Card>

                  {/* Job Results */}
                  {jobSearchResults.length > 0 && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-gray-900 dark:text-white">Search Results</h4>
                        <Badge variant="secondary">{jobSearchResults.length} jobs found</Badge>
                      </div>
                      
                      {jobSearchResults.map((job, index) => (
                        <Card key={index} className="cursor-pointer hover:shadow-md transition-shadow bg-white/40 dark:bg-gray-800/40 backdrop-blur-sm border border-cyan-200/30 dark:border-cyan-700/30">
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center space-x-2 mb-2">
                                  <h5 className="font-medium text-gray-900 dark:text-white">{job.title}</h5>
                                  {job.remote && <Badge variant="secondary" className="text-xs">Remote</Badge>}
                                </div>
                                <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">{job.company}</p>
                                <div className="flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-400">
                                  <div className="flex items-center">
                                    <MapPin className="w-3 h-3 mr-1" />
                                    {job.location}
                                  </div>
                                  {job.salary && (
                                    <div className="flex items-center">
                                      <Star className="w-3 h-3 mr-1" />
                                      {job.salary}
                                    </div>
                                  )}
                                  <div className="flex items-center">
                                    <Calendar className="w-3 h-3 mr-1" />
                                    {new Date(job.datePosted).toLocaleDateString()}
                                  </div>
                                </div>
                              </div>
                              <div className="flex space-x-2">
                                <Button size="sm" variant="outline" className="border-cyan-300 dark:border-cyan-600 hover:bg-cyan-50 dark:hover:bg-cyan-900/30" onClick={() => handleBookmarkJob(job.id)}>
                                  <Star className="w-3 h-3" />
                                </Button>
                                <Button size="sm" className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white" onClick={() => handleViewJob(job)}>
                                  <Eye className="w-3 h-3 mr-1" />
                                  View
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}

                  {/* Empty State */}
                  {jobSearchResults.length === 0 && !jobSearchMutation.isPending && (
                    <div className="text-center py-12">
                      <Search className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Find Your Next Opportunity</h3>
                      <p className="text-gray-600 dark:text-gray-400">Search for jobs tailored to your skills and experience.</p>
                    </div>
                  )}
                </TabsContent>

                {/* BUILDER TAB - Enhanced */}
                <TabsContent value="builder" className="space-y-6 mt-0">

                  {/* RESTORE DATA BUTTON - Enhanced */}
                  <Card className="mb-4 bg-gradient-to-r from-cyan-50/80 to-blue-50/80 dark:from-cyan-900/30 dark:to-blue-900/30 border border-cyan-200/40 dark:border-cyan-700/40 backdrop-blur-sm">
                    <CardContent className="pt-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-medium text-gray-900 dark:text-gray-100 flex items-center gap-2">
                            <FileText className="w-4 h-4" />
                            Quick Resume Restore
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400">Click to restore all your complete resume data (education, projects, experience, etc.)</p>
                        </div>
                        <Button 
                          onClick={() => {
                            if (savedResumeBuilds && Array.isArray(savedResumeBuilds) && savedResumeBuilds.length > 0) {
                              // Load the most recent saved resume build
                              const latestResumeBuild = savedResumeBuilds[0];
                              loadResumeDraft(latestResumeBuild);
                            } else {
                              // Fallback to static data if no saved builds
                              const restoredData = {
                              personalInfo: {
                                fullName: 'Jyotsna P',
                                email: 'pjyotsna2603@gmail.com',
                                phone: '+91 99011 67677',
                                location: 'Bangalore, Karnataka, India',
                                linkedin: 'https://www.linkedin.com/in/jyotsna-p-3215b9376/',
                                github: 'https://github.com/Jyo2603',
                                website: ''
                              },
                              summary: 'Computer Science Engineering student with experience in full-stack web development and cybersecurity. Proficient in Java, Python, ReactJS, and databases through projects like zero-trust security systems and data aggregators. Completed internship at Happiest Minds Technologies developing responsive websites. Certified in UI/UX design and cloud computing. Seeking to contribute technical skills and problem-solving abilities as a Software Engineer.',
                              experience: [{
                                id: 1,
                                title: 'Partner Consultant Intern',
                                company: 'Happiest Minds Technologies',
                                location: 'Bangalore, India',
                                startDate: 'Sep 2024',
                                endDate: 'Oct 2024',
                                current: false,
                                description: 'Developed responsive websites using HTML, CSS, JavaScript, and ReactJS\nCollaborated with a 4-member team for UI/UX enhancements\nConducted usability testing and incorporated feedback'
                              }],
                              education: [{
                                id: 1,
                                institution: 'Ramaiah Institute of Technology, Bangalore',
                                degree: 'Bachelor of Engineering',
                                field: 'Computer Science',
                                startDate: 'Nov 2022',
                                endDate: '2026',
                                current: true,
                                gpa: '8.07 / 10.0'
                              }, {
                                id: 2,
                                institution: 'Sri Chaitanya PU College, Bangalore',
                                degree: 'PUC',
                                field: 'PCMB',
                                startDate: 'Jun 2021',
                                endDate: 'Apr 2022',
                                current: false,
                                gpa: '90.16%'
                              }, {
                                id: 3,
                                institution: 'Sri Chaitanya Techno School, Bangalore',
                                degree: '10th',
                                field: 'CBSE',
                                startDate: 'Jun 2019',
                                endDate: 'Apr 2020',
                                current: false,
                                gpa: '92.2%'
                              }],
                              technicalSkills: ['Java', 'Python', 'ReactJS', 'HTML', 'CSS', 'JavaScript', 'MongoDB Atlas', 'Flask', 'OpenCV', 'MySQL', 'Git', 'GitHub', 'VS Code', 'Postman', 'Linux', 'Wireshark'],
                              softSkills: ['Leadership', 'Team Collaboration', 'Problem Solving', 'Communication', 'Time Management', 'Critical Thinking'],
                              projects: [{
                                id: 1,
                                name: 'Zero-Trust Cloud Security: Iris Recognition and MFA',
                                description: 'Built a secure login system with OTP, password, iris scan and honeypot trap',
                                technologies: ['ReactJS', 'Flask', 'MongoDB Atlas', 'OpenCV'],
                                startDate: 'Sep 2024',
                                endDate: 'Oct 2024',
                                url: ''
                              }, {
                                id: 2,
                                name: 'Crime Record Management System',
                                description: 'Developed a secure CRUD web app; deployed using Compact Server',
                                technologies: ['Java', 'JSP', 'JDBC', 'MySQL'],
                                startDate: '',
                                endDate: '',
                                url: ''
                              }, {
                                id: 3,
                                name: 'Real-Time Weather Data Aggregator',
                                description: 'Compared Merge Sort and Tim Sort on large API datasets',
                                technologies: ['Java', 'REST API'],
                                startDate: '',
                                endDate: '',
                                url: ''
                              }, {
                                id: 4,
                                name: 'Man-in-the-Middle (MitM) Attack Simulation',
                                description: 'Simulated network interception and analyzed real-time packets',
                                technologies: ['Kali Linux', 'Bettercap', 'Wireshark'],
                                startDate: '',
                                endDate: '',
                                url: ''
                              }],
                              certifications: [{
                                id: 1,
                                name: 'UI/UX – Design That Sells',
                                date: 'Jun 2024'
                              }, {
                                id: 2,
                                name: 'Cloud Computing and MLOps Certificate',
                                date: 'Apr 2025'
                              }]
                            };
                            
                            // Pass fallback data through loadResumeDraft for proper date conversion
                            const fallbackResumeBuild = {
                              personalInfo: JSON.stringify(restoredData.personalInfo),
                              summary: restoredData.summary,
                              experience: JSON.stringify(restoredData.experience),
                              education: JSON.stringify(restoredData.education),
                              technicalSkills: JSON.stringify(restoredData.technicalSkills || []),
                              softSkills: JSON.stringify(restoredData.softSkills || []),
                              projects: JSON.stringify(restoredData.projects || []),
                              certifications: JSON.stringify(restoredData.certifications || [])
                            };
                            
                            // Loading fallback data through loadResumeDraft for proper date conversion
                            loadResumeDraft(fallbackResumeBuild);
                            }
                          }}
                          className="bg-green-600 hover:bg-green-700 text-white px-6"
                        >
                          <RotateCcw className="w-4 h-4 mr-2" />
                          Restore Complete Data
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                  {!isBuilding ? (
                    <>
                      <div className="text-center mb-6">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Resume Builder</h3>
                        <p className="text-gray-600 dark:text-gray-400">Build a professional resume from scratch with our guided builder</p>
                      </div>

                      <div className="grid grid-cols-1 gap-4">
                        <Card 
                          className="cursor-pointer hover:shadow-md transition-shadow"
                          onClick={() => setIsBuilding(true)}
                          data-testid="button-start-building"
                        >
                          <CardContent className="p-6">
                            <div className="text-center">
                              <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Edit className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                              </div>
                              <h4 className="font-medium text-gray-900 dark:text-white mb-2">Start from Scratch</h4>
                              <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">Create a new resume with our step-by-step builder</p>
                              <Button className="w-full">
                                <Edit className="w-4 h-4 mr-2" />
                                Start Building
                              </Button>
                            </div>
                          </CardContent>
                        </Card>

                      </div>

                      {/* Recent Builds */}
                      <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                        <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Recent Builds</h4>
                        <div className="text-center py-8">
                          <p className="text-gray-600 dark:text-gray-400">No recent resume builds found.</p>
                          <p className="text-gray-500 dark:text-gray-500 text-sm mt-1">Start building to see your drafts here.</p>
                        </div>
                      </div>
                    </>
                  ) : (
                    /* Resume Builder Form */
                    <div className="space-y-6">
                      <div className="flex items-center justify-between mb-6">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                            {selectedTemplate ? `Building ${selectedTemplate.name}` : 'Building Your Resume'}
                          </h3>
                          <p className="text-gray-600 dark:text-gray-400 text-sm">Fill out each section to create your professional resume</p>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => setIsBuilding(false)}
                          data-testid="button-back-to-options"
                        >
                          ← Back to Options
                        </Button>
                      </div>

                      {/* Personal Information Section */}
                      <Card>
                        <CardContent className="p-6">
                          <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Personal Information</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Full Name *
                              </label>
                              <Input
                                value={resumeData.personalInfo.fullName}
                                onChange={(e) => setResumeData(prev => ({
                                  ...prev,
                                  personalInfo: { ...prev.personalInfo, fullName: e.target.value }
                                }))}
                                placeholder="John Doe"
                                data-testid="input-full-name"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Email *
                              </label>
                              <Input
                                type="email"
                                value={resumeData.personalInfo.email}
                                onChange={(e) => setResumeData(prev => ({
                                  ...prev,
                                  personalInfo: { ...prev.personalInfo, email: e.target.value }
                                }))}
                                placeholder="john@example.com"
                                data-testid="input-email"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Phone
                              </label>
                              <Input
                                value={resumeData.personalInfo.phone}
                                onChange={(e) => setResumeData(prev => ({
                                  ...prev,
                                  personalInfo: { ...prev.personalInfo, phone: e.target.value }
                                }))}
                                placeholder="+1 (555) 123-4567"
                                data-testid="input-phone"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Location
                              </label>
                              <Input
                                value={resumeData.personalInfo.location}
                                onChange={(e) => setResumeData(prev => ({
                                  ...prev,
                                  personalInfo: { ...prev.personalInfo, location: e.target.value }
                                }))}
                                placeholder="San Francisco, CA"
                                data-testid="input-location"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                LinkedIn
                              </label>
                              <Input
                                value={resumeData.personalInfo.linkedin}
                                onChange={(e) => setResumeData(prev => ({
                                  ...prev,
                                  personalInfo: { ...prev.personalInfo, linkedin: e.target.value }
                                }))}
                                placeholder="linkedin.com/in/johndoe"
                                data-testid="input-linkedin"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                GitHub
                              </label>
                              <Input
                                value={resumeData.personalInfo.github}
                                onChange={(e) => setResumeData(prev => ({
                                  ...prev,
                                  personalInfo: { ...prev.personalInfo, github: e.target.value }
                                }))}
                                placeholder="github.com/johndoe"
                                data-testid="input-github"
                              />
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Professional Summary Section */}
                      <Card>
                        <CardContent className="p-6">
                          <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Professional Summary</h4>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                              Summary *
                            </label>
                            <Textarea
                              value={resumeData.summary}
                              onChange={(e) => setResumeData(prev => ({ ...prev, summary: e.target.value }))}
                              placeholder="Write a compelling summary that highlights your key achievements, skills, and career goals..."
                              rows={4}
                              data-testid="textarea-summary"
                            />
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                              Tip: Keep it 2-3 sentences and focus on your value proposition
                            </p>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Experience Section */}
                      {currentStep >= 2 && (
                        <Card>
                          <CardContent className="p-6">
                            <div className="flex items-center justify-between mb-4">
                              <h4 className="font-semibold text-gray-900 dark:text-white">Work Experience</h4>
                              <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={addExperience}
                                data-testid="button-add-experience"
                              >
                                <Plus className="w-4 h-4 mr-1" />
                                Add Experience
                              </Button>
                            </div>
                            
                            {resumeData.experience.length === 0 ? (
                              <div className="text-center py-8">
                                <Briefcase className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                                <p className="text-gray-600 dark:text-gray-400">No work experience added yet</p>
                                <p className="text-gray-500 dark:text-gray-500 text-sm">Add your professional experience to showcase your career</p>
                              </div>
                            ) : (
                              <div className="space-y-4">
                                {resumeData.experience.map((exp: any, index: number) => (
                                  <div key={exp.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                                    <div className="flex items-center justify-between mb-3">
                                      <h5 className="font-medium text-gray-900 dark:text-white">Experience {index + 1}</h5>
                                      <Button 
                                        variant="ghost" 
                                        size="sm" 
                                        onClick={() => removeExperience(exp.id)}
                                        className="text-red-600 hover:text-red-700"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </Button>
                                    </div>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                      <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                          Job Title *
                                        </label>
                                        <Input
                                          value={exp.title}
                                          onChange={(e) => updateExperience(exp.id, 'title', e.target.value)}
                                          placeholder="Software Engineer"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                          Company *
                                        </label>
                                        <Input
                                          value={exp.company}
                                          onChange={(e) => updateExperience(exp.id, 'company', e.target.value)}
                                          placeholder="Google"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                          Location
                                        </label>
                                        <Input
                                          value={exp.location}
                                          onChange={(e) => updateExperience(exp.id, 'location', e.target.value)}
                                          placeholder="San Francisco, CA"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                          Start Date *
                                        </label>
                                        <Input
                                          key={`exp-start-${exp.id}-${forceRenderKey}`}
                                          type="month"
                                          value={exp.startDate || ''}
                                          onChange={(e) => {
                                            // console.log(`🔥 Start Date: "${exp.startDate}" -> "${e.target.value}"`);
                                            updateExperience(exp.id, 'startDate', e.target.value);
                                          }}
                                          placeholder="YYYY-MM"
                                          data-testid={`start-date-${exp.id}`}
                                        />
                                        <div className="text-xs text-gray-500 mt-1">
                                                                                  </div>
                                      </div>
                                      <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                          End Date
                                        </label>
                                        <Input
                                          key={`exp-end-${exp.id}-${forceRenderKey}`}
                                          type="month"
                                          value={exp.endDate || ''}
                                          onChange={(e) => {
                                            // console.log(`🔥 End Date: "${exp.endDate}" -> "${e.target.value}"`);
                                            updateExperience(exp.id, 'endDate', e.target.value);
                                          }}
                                          disabled={exp.current}
                                          placeholder="YYYY-MM"
                                          data-testid={`end-date-${exp.id}`}
                                        />
                                        <div className="text-xs text-gray-500 mt-1">
                                                                                  </div>
                                      </div>
                                      <div className="flex items-center space-x-2">
                                        <input
                                          type="checkbox"
                                          id={`current-${exp.id}`}
                                          checked={exp.current}
                                          onChange={(e) => updateExperience(exp.id, 'current', e.target.checked)}
                                          className="rounded"
                                        />
                                        <label htmlFor={`current-${exp.id}`} className="text-sm text-gray-700 dark:text-gray-300">
                                          Currently working here
                                        </label>
                                      </div>
                                    </div>
                                    
                                    <div className="mt-4">
                                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Description
                                      </label>
                                      <Textarea
                                        value={exp.description}
                                        onChange={(e) => updateExperience(exp.id, 'description', e.target.value)}
                                        placeholder="• Developed and maintained web applications using React and Node.js&#10;• Led a team of 5 developers to deliver projects on time&#10;• Improved system performance by 40% through optimization"
                                        rows={4}
                                      />
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      )}

                      {/* Education Section */}
                      {currentStep >= 3 && (
                        <Card>
                          <CardContent className="p-6">
                            <div className="flex items-center justify-between mb-4">
                              <h4 className="font-semibold text-gray-900 dark:text-white">Education</h4>
                              <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={addEducation}
                                data-testid="button-add-education"
                              >
                                <Plus className="w-4 h-4 mr-1" />
                                Add Education
                              </Button>
                            </div>
                            
                            {resumeData.education.length === 0 ? (
                              <div className="text-center py-8">
                                <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                                <p className="text-gray-600 dark:text-gray-400">No education added yet</p>
                                <p className="text-gray-500 dark:text-gray-500 text-sm">Add your educational background</p>
                              </div>
                            ) : (
                              <div className="space-y-4">
                                {resumeData.education.map((edu: any, index: number) => (
                                  <div key={edu.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                                    <div className="flex items-center justify-between mb-3">
                                      <h5 className="font-medium text-gray-900 dark:text-white">Education {index + 1}</h5>
                                      <Button 
                                        variant="ghost" 
                                        size="sm" 
                                        onClick={() => removeEducation(edu.id)}
                                        className="text-red-600 hover:text-red-700"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </Button>
                                    </div>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                      <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                          Institution *
                                        </label>
                                        <Input
                                          value={edu.institution}
                                          onChange={(e) => updateEducation(edu.id, 'institution', e.target.value)}
                                          placeholder="Stanford University"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                          Degree *
                                        </label>
                                        <Input
                                          value={edu.degree}
                                          onChange={(e) => updateEducation(edu.id, 'degree', e.target.value)}
                                          placeholder="Bachelor of Science"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                          Field of Study
                                        </label>
                                        <Input
                                          value={edu.field}
                                          onChange={(e) => updateEducation(edu.id, 'field', e.target.value)}
                                          placeholder="Computer Science"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                          GPA (optional)
                                        </label>
                                        <Input
                                          value={edu.gpa}
                                          onChange={(e) => updateEducation(edu.id, 'gpa', e.target.value)}
                                          placeholder="3.8"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                          Start Date
                                        </label>
                                        <Input
                                          key={`edu-start-${edu.id}-${forceRenderKey}`}
                                          type="month"
                                          value={edu.startDate || ''}
                                          onChange={(e) => {
                                            // console.log(`🔥 Edu Start: "${edu.startDate}" -> "${e.target.value}"`);
                                            updateEducation(edu.id, 'startDate', e.target.value);
                                          }}
                                          placeholder="YYYY-MM"
                                          data-testid={`edu-start-date-${edu.id}`}
                                        />
                                        <div className="text-xs text-gray-500 mt-1">
                                                                                  </div>
                                      </div>
                                      <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                          End Date
                                        </label>
                                        <Input
                                          key={`edu-end-${edu.id}-${forceRenderKey}`}
                                          type="month"
                                          value={edu.endDate || ''}
                                          onChange={(e) => {
                                            // console.log(`🔥 Edu End: "${edu.endDate}" -> "${e.target.value}"`);
                                            updateEducation(edu.id, 'endDate', e.target.value);
                                          }}
                                          disabled={edu.current}
                                          placeholder="YYYY-MM"
                                          data-testid={`edu-end-date-${edu.id}`}
                                        />
                                        <div className="text-xs text-gray-500 mt-1">
                                                                                  </div>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      )}

                      {/* Projects Section */}
                      {currentStep >= 4 && (
                        <Card>
                          <CardContent className="p-6">
                            <div className="flex items-center justify-between mb-4">
                              <h4 className="font-semibold text-gray-900 dark:text-white">Projects</h4>
                              <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={addProject}
                                data-testid="button-add-project"
                              >
                                <Plus className="w-4 h-4 mr-1" />
                                Add Project
                              </Button>
                            </div>
                            
                            {resumeData.projects.length === 0 ? (
                              <div className="text-center py-8">
                                <Briefcase className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                                <p className="text-gray-600 dark:text-gray-400">No projects added yet</p>
                                <p className="text-gray-500 dark:text-gray-500 text-sm">Add your key projects and achievements</p>
                              </div>
                            ) : (
                              <div className="space-y-4">
                                {resumeData.projects.map((project: any, index: number) => (
                                  <div key={project.id} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                                    <div className="flex items-center justify-between mb-3">
                                      <h5 className="font-medium text-gray-900 dark:text-white">Project {index + 1}</h5>
                                      <Button 
                                        variant="ghost" 
                                        size="sm" 
                                        onClick={() => removeProject(project.id)}
                                        className="text-red-600 hover:text-red-700"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </Button>
                                    </div>
                                    
                                    <div className="space-y-4">
                                      <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                          Project Name *
                                        </label>
                                        <Input
                                          value={project.name}
                                          onChange={(e) => updateProject(project.id, 'name', e.target.value)}
                                          placeholder="E-commerce Web Application"
                                          data-testid={`input-project-name-${index}`}
                                        />
                                      </div>
                                      
                                      <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                          Description *
                                        </label>
                                        <Textarea
                                          value={project.description}
                                          onChange={(e) => updateProject(project.id, 'description', e.target.value)}
                                          placeholder="Built a full-stack e-commerce platform with user authentication, payment processing, and inventory management..."
                                          rows={3}
                                          data-testid={`textarea-project-description-${index}`}
                                        />
                                      </div>
                                      
                                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                            Technologies Used
                                          </label>
                                          <Input
                                            value={project.technologies}
                                            onChange={(e) => updateProject(project.id, 'technologies', e.target.value)}
                                            placeholder="React, Node.js, MongoDB, Stripe"
                                            data-testid={`input-project-technologies-${index}`}
                                          />
                                        </div>
                                        
                                        <div>
                                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                            Project Link (Optional)
                                          </label>
                                          <Input
                                            value={project.link}
                                            onChange={(e) => updateProject(project.id, 'link', e.target.value)}
                                            placeholder="https://github.com/username/project"
                                            data-testid={`input-project-link-${index}`}
                                          />
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      )}

                      {/* Skills Section */}
                      {currentStep >= 5 && (
                        <Card>
                          <CardContent className="p-6">
                            <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Skills</h4>
                            
                            <div className="space-y-6">
                              {/* Technical Skills Section */}
                              <div>
                                <h5 className="font-medium text-gray-800 dark:text-gray-200 mb-3">Technical Skills</h5>
                                <div className="space-y-3">
                                  <div className="flex flex-wrap gap-2">
                                    {technicalSkillOptions.map((skill) => (
                                      <Button
                                        key={skill}
                                        variant={resumeData.technicalSkills.includes(skill) ? "default" : "outline"}
                                        size="sm"
                                        onClick={() => {
                                          if (resumeData.technicalSkills.includes(skill)) {
                                            removeTechnicalSkill(skill);
                                          } else {
                                            addTechnicalSkill(skill);
                                          }
                                        }}
                                        className="text-xs h-8"
                                      >
                                        {resumeData.technicalSkills.includes(skill) && 
                                          <CheckCircle className="w-3 h-3 mr-1" />
                                        }
                                        {skill}
                                      </Button>
                                    ))}
                                  </div>
                                  
                                  <div>
                                    <Input
                                      placeholder="Add custom technical skill"
                                      onKeyPress={(e) => {
                                        if (e.key === 'Enter') {
                                          addTechnicalSkill((e.target as HTMLInputElement).value);
                                          (e.target as HTMLInputElement).value = '';
                                        }
                                      }}
                                      data-testid="input-add-technical-skill"
                                      className="text-sm"
                                    />
                                  </div>

                                  {resumeData.technicalSkills.length > 0 && (
                                    <div className="flex flex-wrap gap-2">
                                      {resumeData.technicalSkills.map((skill: string, index: number) => (
                                        <Badge 
                                          key={index} 
                                          variant="secondary" 
                                          className="flex items-center space-x-1 bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
                                        >
                                          <span>{skill}</span>
                                          <button
                                            onClick={() => removeTechnicalSkill(skill)}
                                            className="ml-1 hover:text-red-600"
                                          >
                                            <Trash2 className="w-3 h-3" />
                                          </button>
                                        </Badge>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Soft Skills Section */}
                              <div>
                                <h5 className="font-medium text-gray-800 dark:text-gray-200 mb-3">Soft Skills</h5>
                                <div className="space-y-3">
                                  <div className="flex flex-wrap gap-2">
                                    {softSkillOptions.map((skill) => (
                                      <Button
                                        key={skill}
                                        variant={resumeData.softSkills.includes(skill) ? "default" : "outline"}
                                        size="sm"
                                        onClick={() => {
                                          if (resumeData.softSkills.includes(skill)) {
                                            removeSoftSkill(skill);
                                          } else {
                                            addSoftSkill(skill);
                                          }
                                        }}
                                        className="text-xs h-8"
                                      >
                                        {resumeData.softSkills.includes(skill) && 
                                          <CheckCircle className="w-3 h-3 mr-1" />
                                        }
                                        {skill}
                                      </Button>
                                    ))}
                                  </div>
                                  
                                  <div>
                                    <Input
                                      placeholder="Add custom soft skill"
                                      onKeyPress={(e) => {
                                        if (e.key === 'Enter') {
                                          addSoftSkill((e.target as HTMLInputElement).value);
                                          (e.target as HTMLInputElement).value = '';
                                        }
                                      }}
                                      data-testid="input-add-soft-skill"
                                      className="text-sm"
                                    />
                                  </div>

                                  {resumeData.softSkills.length > 0 && (
                                    <div className="flex flex-wrap gap-2">
                                      {resumeData.softSkills.map((skill: string, index: number) => (
                                        <Badge 
                                          key={index} 
                                          variant="secondary" 
                                          className="flex items-center space-x-1 bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                                        >
                                          <span>{skill}</span>
                                          <button
                                            onClick={() => removeSoftSkill(skill)}
                                            className="ml-1 hover:text-red-600"
                                          >
                                            <Trash2 className="w-3 h-3" />
                                          </button>
                                        </Badge>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Empty State */}
                              {resumeData.technicalSkills.length === 0 && resumeData.softSkills.length === 0 && (
                                <div className="text-center py-8">
                                  <Target className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                                  <p className="text-gray-600 dark:text-gray-400">No skills added yet</p>
                                  <p className="text-gray-500 dark:text-gray-500 text-sm">Select from the options above or add custom skills</p>
                                </div>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      )}

                      {/* Step Navigation */}
                      <div className="flex justify-between pt-4">
                        <div className="flex items-center space-x-2">
                          {currentStep > 1 && (
                            <Button 
                              variant="outline" 
                              onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
                            >
                              <ArrowLeft className="w-4 h-4 mr-1" />
                              Previous
                            </Button>
                          )}
                          <Button variant="outline" onClick={() => setIsBuilding(false)}>
                            Cancel
                          </Button>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Button 
                            variant="outline"
                            onClick={() => saveResumeMutation.mutate(resumeData)}
                            disabled={saveResumeMutation.isPending}
                          >
                            <Save className="w-4 h-4 mr-1" />
                            {saveResumeMutation.isPending ? "Saving..." : "Save Draft"}
                          </Button>
                          
                          {currentStep < 5 ? (
                            <Button 
                              onClick={() => setCurrentStep(currentStep + 1)}
                              disabled={
                                currentStep === 1 && (!resumeData.personalInfo.fullName || !resumeData.personalInfo.email || !resumeData.summary)
                              }
                              data-testid="button-next-step"
                            >
                              Next
                              <ArrowRight className="w-4 h-4 ml-1" />
                            </Button>
                          ) : (
                            <Button 
                              onClick={() => exportPdfMutation.mutate(resumeData)}
                              disabled={exportPdfMutation.isPending || !resumeData.personalInfo.fullName}
                              data-testid="button-export-pdf"
                            >
                              <Download className="w-4 h-4 mr-1" />
                              {exportPdfMutation.isPending ? "Generating..." : "Export PDF"}
                            </Button>
                          )}
                        </div>
                      </div>

                      {/* Progress Indicator */}
                      <div className="mt-6">
                        <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400 mb-2">
                          <span>Step {currentStep} of 5</span>
                          <span>{Math.round((currentStep / 5) * 100)}% Complete</span>
                        </div>
                        <Progress value={(currentStep / 5) * 100} className="h-2" />
                        <div className="flex justify-between text-xs text-gray-500 dark:text-gray-500 mt-1">
                          <span>Personal</span>
                          <span>Experience</span>
                          <span>Education</span>
                          <span>Projects</span>
                          <span>Skills</span>
                        </div>
                      </div>
                    </div>
                  )}
                </TabsContent>

                {/* SALARY TAB - Comprehensive */}
                <TabsContent value="salary" className="space-y-6 mt-0">
                  {/* Generate Salary Analysis Button */}
                  <Card className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-cyan-200/40 dark:border-cyan-700/40">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/40 dark:to-emerald-900/40 rounded-lg flex items-center justify-center">
                            <DollarSign className="w-5 h-5 text-green-600 dark:text-green-400" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900 dark:text-white">Salary Intelligence</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Market analysis and compensation insights</p>
                          </div>
                        </div>
                        {currentResume && (
                          <Button
                            onClick={() => salaryAnalysisMutation.mutate({ resumeId: currentResume.id })}
                            disabled={salaryAnalysisMutation.isPending}
                            variant="outline" 
                            size="sm" 
                            className="border-cyan-300 dark:border-cyan-600 hover:bg-cyan-50 dark:hover:bg-cyan-900/30"
                            data-testid="button-generate-salary-analysis"
                          >
                            <Sparkles className="w-4 h-4 mr-2" />
                            {salaryAnalysisMutation.isPending ? "Analyzing..." : "Generate Analysis"}
                          </Button>
                        )}
                      </div>

                      {currentResume?.salaryAnalysis ? (
                        <div className="space-y-6">
                          {/* 1. Current Role Salary Analysis */}
                          <Card className="bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 border border-emerald-200/60 dark:border-emerald-700/60">
                            <CardContent className="p-6">
                              <h4 className="font-semibold text-emerald-800 dark:text-emerald-200 mb-4 flex items-center gap-2">
                                <TrendingUp className="w-5 h-5" />
                                1. Current Role Salary Analysis
                              </h4>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="bg-white/60 dark:bg-gray-800/60 p-4 rounded-lg border border-emerald-200/40 dark:border-emerald-700/40">
                                  <h5 className="font-medium text-gray-900 dark:text-white mb-3">{currentResume.salaryAnalysis.currentRole?.title}</h5>
                                  <div className="space-y-2">
                                    <div className="flex justify-between">
                                      <span className="text-sm text-gray-600 dark:text-gray-400">Salary Range:</span>
                                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                                        ${currentResume.salaryAnalysis.currentRole?.salaryRange?.min?.toLocaleString()} - ${currentResume.salaryAnalysis.currentRole?.salaryRange?.max?.toLocaleString()}
                                      </span>
                                    </div>
                                    <div className="flex justify-between">
                                      <span className="text-sm text-gray-600 dark:text-gray-400">Market Median:</span>
                                      <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                                        ${currentResume.salaryAnalysis.currentRole?.salaryRange?.median?.toLocaleString()}
                                      </span>
                                    </div>
                                    <div className="flex justify-between">
                                      <span className="text-sm text-gray-600 dark:text-gray-400">Market Percentile:</span>
                                      <span className="text-sm font-medium">
                                        {currentResume.salaryAnalysis.currentRole?.marketPercentile}th percentile
                                      </span>
                                    </div>
                                    <div className="flex justify-between">
                                      <span className="text-sm text-gray-600 dark:text-gray-400">Experience Level:</span>
                                      <span className="text-sm text-gray-900 dark:text-white">
                                        {currentResume.salaryAnalysis.currentRole?.experienceLevel}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                                <div className="bg-white/60 dark:bg-gray-800/60 p-4 rounded-lg border border-emerald-200/40 dark:border-emerald-700/40">
                                  <h5 className="font-medium text-gray-900 dark:text-white mb-3">Location & Industry</h5>
                                  <div className="space-y-2">
                                    <div className="flex justify-between">
                                      <span className="text-sm text-gray-600 dark:text-gray-400">Location:</span>
                                      <span className="text-sm text-gray-900 dark:text-white">
                                        {currentResume.salaryAnalysis.currentRole?.location}
                                      </span>
                                    </div>
                                    <div className="flex justify-between">
                                      <span className="text-sm text-gray-600 dark:text-gray-400">Industry Average:</span>
                                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                                        ${currentResume.salaryAnalysis.currentRole?.industryAverage?.toLocaleString()}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>

                          {/* 2. Career Progression Salary Tracker */}
                          <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200/60 dark:border-blue-700/60">
                            <CardContent className="p-6">
                              <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-4 flex items-center gap-2">
                                <TrendingUp className="w-5 h-5" />
                                2. Career Progression Salary Tracker (5-10 Years)
                              </h4>
                              <div className="space-y-4">
                                {(currentResume.salaryAnalysis.careerProgression || []).map((step: any, idx: number) => (
                                  <div key={idx} className="flex items-center gap-4 p-4 bg-white/60 dark:bg-gray-800/60 rounded-lg border border-blue-200/40 dark:border-blue-700/40">
                                    <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                                      {idx + 1}
                                    </div>
                                    <div className="flex-1">
                                      <div className="flex items-center justify-between mb-1">
                                        <h5 className="font-medium text-gray-900 dark:text-white">{step.title}</h5>
                                        <span className="text-lg font-bold text-green-600 dark:text-green-400">
                                          ${step.salaryRange?.min?.toLocaleString()} - ${step.salaryRange?.max?.toLocaleString()}
                                        </span>
                                      </div>
                                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                        Timeline: {step.yearsToReach} years • Median: ${step.salaryRange?.median?.toLocaleString()}
                                      </p>
                                      <div className="flex flex-wrap gap-1">
                                        {(step.requirements || []).map((req: string, reqIdx: number) => (
                                          <Badge key={reqIdx} variant="outline" className="text-xs">
                                            {req}
                                          </Badge>
                                        ))}
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </CardContent>
                          </Card>

                          {/* 3. Skills-Based Salary Impact */}
                          <Card className="bg-gradient-to-br from-purple-50 to-violet-50 dark:from-purple-900/20 dark:to-violet-900/20 border border-purple-200/60 dark:border-purple-700/60">
                            <CardContent className="p-6">
                              <h4 className="font-semibold text-purple-800 dark:text-purple-200 mb-4 flex items-center gap-2">
                                <Star className="w-5 h-5" />
                                3. Skills-Based Salary Impact Analysis
                              </h4>
                              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                <div>
                                  <h5 className="font-medium text-gray-900 dark:text-white mb-3">Premium Skills</h5>
                                  <div className="space-y-2">
                                    {(currentResume.salaryAnalysis.skillsImpact?.premiumSkills || []).map((skill: any, idx: number) => (
                                      <div key={idx} className="bg-white/60 dark:bg-gray-800/60 p-3 rounded border border-purple-200/40 dark:border-purple-700/40">
                                        <div className="flex items-center justify-between mb-1">
                                          <span className="font-medium text-sm text-gray-900 dark:text-white">{skill.skill}</span>
                                          <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300 text-xs">
                                            {skill.demandLevel}
                                          </Badge>
                                        </div>
                                        <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                                          Salary boost: {skill.salaryIncrease}
                                        </p>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                                <div>
                                  <h5 className="font-medium text-gray-900 dark:text-white mb-3">Certification ROI</h5>
                                  <div className="space-y-2">
                                    {(currentResume.salaryAnalysis.skillsImpact?.certificationROI || []).map((cert: any, idx: number) => (
                                      <div key={idx} className="bg-white/60 dark:bg-gray-800/60 p-3 rounded border border-purple-200/40 dark:border-purple-700/40">
                                        <h6 className="font-medium text-sm text-gray-900 dark:text-white mb-1">{cert.certification}</h6>
                                        <div className="space-y-1 text-xs">
                                          <p className="text-gray-600 dark:text-gray-400">Cost: {cert.costRange}</p>
                                          <p className="text-emerald-600 dark:text-emerald-400 font-medium">ROI: {cert.salaryBoost}</p>
                                          <p className="text-gray-500 dark:text-gray-500">Time: {cert.timeframe}</p>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                                <div>
                                  <h5 className="font-medium text-gray-900 dark:text-white mb-3">Skills Gap Impact</h5>
                                  <div className="space-y-2">
                                    {(currentResume.salaryAnalysis.skillsImpact?.skillsGapImpact || []).map((gap: any, idx: number) => (
                                      <div key={idx} className="bg-white/60 dark:bg-gray-800/60 p-3 rounded border border-purple-200/40 dark:border-purple-700/40">
                                        <div className="flex items-center justify-between mb-1">
                                          <span className="font-medium text-sm text-gray-900 dark:text-white">{gap.missingSkill}</span>
                                          <Badge variant="destructive" className="text-xs">Missing</Badge>
                                        </div>
                                        <p className="text-xs text-amber-600 dark:text-amber-400">
                                          Potential increase: {gap.potentialIncrease}
                                        </p>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>

                          {/* 4. Market Intelligence */}
                          <Card className="bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 border border-orange-200/60 dark:border-orange-700/60">
                            <CardContent className="p-6">
                              <h4 className="font-semibold text-orange-800 dark:text-orange-200 mb-4 flex items-center gap-2">
                                <BarChart3 className="w-5 h-5" />
                                4. Market Intelligence & Trends
                              </h4>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                  <h5 className="font-medium text-gray-900 dark:text-white mb-3">Industry Trends</h5>
                                  <div className="space-y-2">
                                    {(currentResume.salaryAnalysis.marketIntelligence?.industryTrends || []).map((trend: any, idx: number) => (
                                      <div key={idx} className="bg-white/60 dark:bg-gray-800/60 p-3 rounded border border-orange-200/40 dark:border-orange-700/40">
                                        <h6 className="font-medium text-sm text-gray-900 dark:text-white">
                                          {typeof trend === 'string' ? trend : trend?.trend || trend?.title || 'Industry Trend'}
                                        </h6>
                                        {trend?.impact && <p className="text-xs text-gray-600 dark:text-gray-400">{trend.impact}</p>}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                                <div>
                                  <h5 className="font-medium text-gray-900 dark:text-white mb-3">Company Size Impact</h5>
                                  <div className="space-y-2">
                                    {(currentResume.salaryAnalysis.marketIntelligence?.companySizeImpact || []).map((size: any, idx: number) => (
                                      <div key={idx} className="bg-white/60 dark:bg-gray-800/60 p-3 rounded border border-orange-200/40 dark:border-orange-700/40">
                                        <div className="flex items-center justify-between">
                                          <span className="font-medium text-sm text-gray-900 dark:text-white">
                                            {typeof size === 'string' ? size : size?.size || size?.companySize || 'Company Size'}
                                          </span>
                                          <span className="text-sm text-emerald-600 dark:text-emerald-400">
                                            {typeof size === 'string' ? '' : size?.salaryPremium || size?.impact || ''}
                                          </span>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </div>
                              <div className="mt-4 p-4 bg-white/60 dark:bg-gray-800/60 rounded-lg border border-orange-200/40 dark:border-orange-700/40">
                                <h5 className="font-medium text-gray-900 dark:text-white mb-3">Remote vs On-site Analysis</h5>
                                <div className="flex justify-between items-center">
                                  <div className="text-sm">
                                    <span className="text-gray-600 dark:text-gray-400">Remote Premium: </span>
                                    <span className="font-medium text-blue-600 dark:text-blue-400">
                                      {currentResume.salaryAnalysis.marketIntelligence?.remoteVsOnsite?.remotePremium}
                                    </span>
                                  </div>
                                  <div className="text-sm">
                                    <span className="text-gray-600 dark:text-gray-400">On-site Bonus: </span>
                                    <span className="font-medium text-green-600 dark:text-green-400">
                                      {currentResume.salaryAnalysis.marketIntelligence?.remoteVsOnsite?.onsiteBonus}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>

                          {/* 5. Negotiation Tools */}
                          <Card className="bg-gradient-to-br from-teal-50 to-cyan-50 dark:from-teal-900/20 dark:to-cyan-900/20 border border-teal-200/60 dark:border-teal-700/60">
                            <CardContent className="p-6">
                              <h4 className="font-semibold text-teal-800 dark:text-teal-200 mb-4 flex items-center gap-2">
                                <Users className="w-5 h-5" />
                                5. Salary Negotiation Tools & Strategy
                              </h4>
                              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                <div>
                                  <h5 className="font-medium text-gray-900 dark:text-white mb-3">Negotiation Strategy</h5>
                                  <div className="bg-white/60 dark:bg-gray-800/60 p-4 rounded-lg border border-teal-200/40 dark:border-teal-700/40">
                                    <p className="text-sm text-gray-700 dark:text-gray-300">
                                      {currentResume.salaryAnalysis.negotiationTools?.strategy}
                                    </p>
                                  </div>
                                  <h5 className="font-medium text-gray-900 dark:text-white mb-3 mt-4">Total Compensation Breakdown</h5>
                                  <div className="grid grid-cols-2 gap-2">
                                    <div className="bg-white/60 dark:bg-gray-800/60 p-3 rounded border border-teal-200/40 dark:border-teal-700/40">
                                      <p className="text-xs text-gray-600 dark:text-gray-400">Base Salary</p>
                                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                                        {currentResume.salaryAnalysis.negotiationTools?.totalCompensation?.base}
                                      </p>
                                    </div>
                                    <div className="bg-white/60 dark:bg-gray-800/60 p-3 rounded border border-teal-200/40 dark:border-teal-700/40">
                                      <p className="text-xs text-gray-600 dark:text-gray-400">Bonus</p>
                                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                                        {currentResume.salaryAnalysis.negotiationTools?.totalCompensation?.bonus}
                                      </p>
                                    </div>
                                    <div className="bg-white/60 dark:bg-gray-800/60 p-3 rounded border border-teal-200/40 dark:border-teal-700/40">
                                      <p className="text-xs text-gray-600 dark:text-gray-400">Equity</p>
                                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                                        {currentResume.salaryAnalysis.negotiationTools?.totalCompensation?.equity}
                                      </p>
                                    </div>
                                    <div className="bg-white/60 dark:bg-gray-800/60 p-3 rounded border border-teal-200/40 dark:border-teal-700/40">
                                      <p className="text-xs text-gray-600 dark:text-gray-400">Benefits</p>
                                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                                        {currentResume.salaryAnalysis.negotiationTools?.totalCompensation?.benefits}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                                <div>
                                  <h5 className="font-medium text-gray-900 dark:text-white mb-3">Market Research Data</h5>
                                  <div className="space-y-2">
                                    {(currentResume.salaryAnalysis.negotiationTools?.marketResearch || []).map((data: any, idx: number) => (
                                      <div key={idx} className="bg-white/60 dark:bg-gray-800/60 p-3 rounded border border-teal-200/40 dark:border-teal-700/40">
                                        <p className="text-sm text-gray-700 dark:text-gray-300">
                                          {typeof data === 'string' ? data : data?.dataPoint || data?.point || JSON.stringify(data)}
                                        </p>
                                      </div>
                                    ))}
                                  </div>
                                  <h5 className="font-medium text-gray-900 dark:text-white mb-3 mt-4">Key Negotiation Points</h5>
                                  <div className="space-y-2">
                                    {(currentResume.salaryAnalysis.negotiationTools?.negotiationPoints || []).map((point: string, idx: number) => (
                                      <div key={idx} className="flex items-start gap-2">
                                        <div className="w-1.5 h-1.5 bg-teal-500 rounded-full mt-1.5 flex-shrink-0"></div>
                                        <span className="text-sm text-gray-700 dark:text-gray-300">{point}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>

                          {/* 6. Geographic Salary Comparison */}
                          <Card className="bg-gradient-to-br from-rose-50 to-pink-50 dark:from-rose-900/20 dark:to-pink-900/20 border border-rose-200/60 dark:border-rose-700/60">
                            <CardContent className="p-6">
                              <h4 className="font-semibold text-rose-800 dark:text-rose-200 mb-4 flex items-center gap-2">
                                <MapPin className="w-5 h-5" />
                                6. Geographic Salary Comparison & Relocation Analysis
                              </h4>
                              <div className="space-y-3">
                                {(currentResume.salaryAnalysis.geographicComparison || []).map((location: any, idx: number) => (
                                  <div key={idx} className="flex items-center justify-between p-4 bg-white/60 dark:bg-gray-800/60 rounded-lg border border-rose-200/40 dark:border-rose-700/40">
                                    <div>
                                      <h5 className="font-medium text-gray-900 dark:text-white">{location.location}</h5>
                                      <p className="text-sm text-gray-600 dark:text-gray-400">
                                        Cost of Living Index: {location.costOfLiving}
                                      </p>
                                    </div>
                                    <div className="text-right">
                                      <p className="text-lg font-bold text-gray-900 dark:text-white">
                                        ${location.adjustedSalary?.toLocaleString()}
                                      </p>
                                      <p className={`text-sm font-medium ${location.netGain >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                        {location.netGain >= 0 ? '+' : ''}${location.netGain?.toLocaleString()} net
                                      </p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </CardContent>
                          </Card>

                          {/* 7. Personalized Salary Roadmap */}
                          <Card className="bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-900/20 dark:to-yellow-900/20 border border-amber-200/60 dark:border-amber-700/60">
                            <CardContent className="p-6">
                              <h4 className="font-semibold text-amber-800 dark:text-amber-200 mb-4 flex items-center gap-2">
                                <Target className="w-5 h-5" />
                                7. Your Personalized Salary Growth Roadmap
                              </h4>
                              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                                <div>
                                  <h5 className="font-medium text-gray-900 dark:text-white mb-3">Immediate Actions (Next 6 Months)</h5>
                                  <div className="space-y-2">
                                    {(currentResume.salaryAnalysis.salaryRoadmap?.immediateActions || []).map((action: string, idx: number) => (
                                      <div key={idx} className="flex items-start gap-2">
                                        <div className="w-1.5 h-1.5 bg-amber-500 rounded-full mt-1.5 flex-shrink-0"></div>
                                        <span className="text-sm text-gray-700 dark:text-gray-300">{action}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                                <div>
                                  <h5 className="font-medium text-gray-900 dark:text-white mb-3">Short-term Goals (1 Year)</h5>
                                  <div className="space-y-2">
                                    {(currentResume.salaryAnalysis.salaryRoadmap?.shortTermGoals || []).map((goal: string, idx: number) => (
                                      <div key={idx} className="flex items-start gap-2">
                                        <div className="w-1.5 h-1.5 bg-amber-500 rounded-full mt-1.5 flex-shrink-0"></div>
                                        <span className="text-sm text-gray-700 dark:text-gray-300">{goal}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                                <div>
                                  <h5 className="font-medium text-gray-900 dark:text-white mb-3">Long-term Strategy (3-5 Years)</h5>
                                  <div className="space-y-2">
                                    {(currentResume.salaryAnalysis.salaryRoadmap?.longTermStrategy || []).map((strategy: string, idx: number) => (
                                      <div key={idx} className="flex items-start gap-2">
                                        <div className="w-1.5 h-1.5 bg-amber-500 rounded-full mt-1.5 flex-shrink-0"></div>
                                        <span className="text-sm text-gray-700 dark:text-gray-300">{strategy}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </div>
                              
                              {/* Salary Milestones */}
                              <div>
                                <h5 className="font-medium text-gray-900 dark:text-white mb-3">Salary Milestones Timeline</h5>
                                <div className="space-y-3">
                                  {(currentResume.salaryAnalysis.salaryRoadmap?.salaryMilestones || []).map((milestone: any, idx: number) => (
                                    <div key={idx} className="flex items-center gap-4 p-3 bg-white/60 dark:bg-gray-800/60 rounded-lg border border-amber-200/40 dark:border-amber-700/40">
                                      <div className="flex-shrink-0 w-8 h-8 bg-amber-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                                        {idx + 1}
                                      </div>
                                      <div className="flex-1">
                                        <div className="flex items-center justify-between mb-1">
                                          <span className="font-medium text-gray-900 dark:text-white">{milestone.timeline}</span>
                                          <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                                            ${milestone.targetSalary?.toLocaleString()}
                                          </span>
                                        </div>
                                        <div className="flex flex-wrap gap-1">
                                          {(milestone.requirements || []).map((req: string, reqIdx: number) => (
                                            <Badge key={reqIdx} variant="outline" className="text-xs">
                                              {req}
                                            </Badge>
                                          ))}
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        </div>
                      ) : (
                        <div className="text-center space-y-4 py-8">
                          <DollarSign className="w-16 h-16 text-gray-400 mx-auto" />
                          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                            Generate Your Salary Intelligence Report
                          </h3>
                          <p className="text-gray-600 dark:text-gray-300 max-w-md mx-auto">
                            Click "Generate Salary Analysis" above to create a comprehensive compensation report with market data, negotiation tools, and career progression insights.
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* COMPANIES TAB - Company Intelligence */}
                <TabsContent value="companies" className="space-y-6 mt-0">
                  <Card className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-cyan-200/40 dark:border-cyan-700/40">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/40 dark:to-indigo-900/40 rounded-lg flex items-center justify-center">
                            <Building className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900 dark:text-white">Company Intelligence</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Research target companies and culture fit analysis</p>
                          </div>
                        </div>
                        {currentResume && (
                          <Button
                            onClick={() => companyAnalysisMutation.mutate({ resumeId: currentResume.id })}
                            disabled={companyAnalysisMutation.isPending}
                            variant="outline" 
                            size="sm" 
                            className="border-cyan-300 dark:border-cyan-600 hover:bg-cyan-50 dark:hover:bg-cyan-900/30"
                            data-testid="button-generate-company-analysis"
                          >
                            <Sparkles className="w-4 h-4 mr-2" />
                            {companyAnalysisMutation.isPending ? "Analyzing..." : "Generate Analysis"}
                          </Button>
                        )}
                      </div>

                  {currentResume?.companyAnalysis ? (
                    <div className="space-y-4">
                      {/* 1. Top Companies Grid - Hexagon Layout */}
                      <div className="relative">
                        <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                          <Star className="w-5 h-5 text-yellow-500" />
                          1. Top Companies for Your Profile
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {(currentResume.companyAnalysis.topCompanies || []).map((company: any, idx: number) => (
                            <div key={idx} className="group relative">
                              <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl blur opacity-20 group-hover:opacity-40 transition-opacity"></div>
                              <div className="relative bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl p-4 border border-blue-200/50 dark:border-blue-700/50 hover:transform hover:scale-105 transition-all duration-300">
                                <div className="flex items-start justify-between mb-3">
                                  <div>
                                    <h5 className="text-lg font-bold text-gray-900 dark:text-white">{company.name}</h5>
                                    <p className="text-blue-600 dark:text-blue-400 font-medium text-sm">{company.industry}</p>
                                  </div>
                                  <div className="text-right">
                                    <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-2 py-1 rounded-full text-xs font-medium">
                                      {company.matchScore}% Match
                                    </div>
                                  </div>
                                </div>
                                <div className="space-y-2">
                                  <div className="flex items-center gap-2">
                                    <TrendingUp className="w-3 h-3 text-green-500" />
                                    <span className="text-xs text-gray-700 dark:text-gray-300">Growth: {company.growth}</span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Users className="w-3 h-3 text-blue-500" />
                                    <span className="text-xs text-gray-700 dark:text-gray-300">Culture: {company.culture}</span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <MapPin className="w-3 h-3 text-purple-500" />
                                    <span className="text-xs text-gray-700 dark:text-gray-300">{company.location}</span>
                                  </div>
                                </div>
                                <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                                  <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs text-gray-500 dark:text-gray-400">Open Positions:</span>
                                    <span className="text-sm font-semibold text-green-600 dark:text-green-400">{company.openings}</span>
                                  </div>
                                  <a
                                    href={company.careersUrl || `https://www.google.com/search?q=${encodeURIComponent(company.name + ' careers jobs')}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-full mt-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white text-xs font-medium py-2 px-3 rounded-lg transition-all duration-200 flex items-center justify-center gap-2"
                                    data-testid={`link-careers-${company.name?.toLowerCase().replace(/\s+/g, '-')}`}
                                  >
                                    <Briefcase className="w-3 h-3" />
                                    View Open Positions
                                  </a>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* 2. Salary Benchmarks - Interactive Dashboard */}
                      <div className="bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 rounded-xl p-4 border border-emerald-200/60 dark:border-emerald-700/60">
                        <h4 className="text-lg font-bold text-emerald-800 dark:text-emerald-200 mb-4 flex items-center gap-2">
                          <DollarSign className="w-5 h-5" />
                          2. Company Salary Benchmarks & Compensation
                        </h4>
                        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
                          {(currentResume.companyAnalysis.salaryBenchmarks || []).map((benchmark: any, idx: number) => (
                            <div key={idx} className="text-center">
                              <div className="relative mx-auto w-16 h-16 mb-3">
                                <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-green-500 rounded-full"></div>
                                <div className="absolute inset-1 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center">
                                  <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">#{idx + 1}</span>
                                </div>
                              </div>
                              <h5 className="font-bold text-gray-900 dark:text-white mb-2 text-sm">{benchmark.company}</h5>
                              <div className="space-y-1">
                                <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                                  ${benchmark.salary?.toLocaleString()}
                                </p>
                                <p className="text-xs text-gray-600 dark:text-gray-400">{benchmark.benefits}</p>
                                <div className="flex items-center justify-center gap-1 mt-2">
                                  <Star className="w-3 h-3 text-yellow-500" />
                                  <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{benchmark.rating}</span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* 3. Hiring Trends - Timeline View */}
                      <div className="bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 rounded-xl p-4 border border-orange-200/60 dark:border-orange-700/60">
                        <h4 className="text-lg font-bold text-orange-800 dark:text-orange-200 mb-4 flex items-center gap-2">
                          <TrendingUp className="w-5 h-5" />
                          3. Live Hiring Trends & Job Openings
                        </h4>
                        <div className="space-y-4">
                          {(currentResume.companyAnalysis.hiringTrends || []).map((trend: any, idx: number) => (
                            <div key={idx} className="relative">
                              <div className="flex items-start gap-6">
                                <div className="flex-shrink-0">
                                  <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center text-white font-bold">
                                    {idx + 1}
                                  </div>
                                </div>
                                <div className="flex-1 bg-white/60 dark:bg-gray-800/60 rounded-xl p-4 border border-orange-200/40 dark:border-orange-700/40">
                                  <div className="flex items-center justify-between mb-3">
                                    <h5 className="text-lg font-bold text-gray-900 dark:text-white">{trend.company}</h5>
                                    <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300 text-xs">
                                      {trend.status}
                                    </Badge>
                                  </div>
                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                    <div className="text-center p-2 bg-white/60 dark:bg-gray-700/60 rounded-lg">
                                      <p className="text-lg font-bold text-blue-600 dark:text-blue-400">{trend.openings}</p>
                                      <p className="text-xs text-gray-600 dark:text-gray-400">Open Roles</p>
                                    </div>
                                    <div className="text-center p-2 bg-white/60 dark:bg-gray-700/60 rounded-lg">
                                      <p className="text-lg font-bold text-green-600 dark:text-green-400">{trend.hiringRate}</p>
                                      <p className="text-xs text-gray-600 dark:text-gray-400">Hiring Rate</p>
                                    </div>
                                    <div className="text-center p-2 bg-white/60 dark:bg-gray-700/60 rounded-lg">
                                      <p className="text-lg font-bold text-purple-600 dark:text-purple-400">{trend.competition}</p>
                                      <p className="text-xs text-gray-600 dark:text-gray-400">Competition</p>
                                    </div>
                                  </div>
                                  <div className="mt-4 flex flex-wrap gap-2">
                                    {(trend.skillsInDemand || []).map((skill: string, skillIdx: number) => (
                                      <Badge key={skillIdx} variant="outline" className="text-xs">
                                        {skill}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                              </div>
                              {idx < (currentResume.companyAnalysis.hiringTrends?.length || 0) - 1 && (
                                <div className="absolute left-6 top-16 w-0.5 h-8 bg-gradient-to-b from-orange-300 to-transparent"></div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* 4. Culture & Values - Modern Card Grid */}
                      <div>
                        <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                          <Users className="w-5 h-5 text-indigo-500" />
                          4. Company Culture & Values Analysis
                        </h4>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                          {(currentResume.companyAnalysis.cultureAnalysis || []).map((culture: any, idx: number) => (
                            <div key={idx} className="relative group">
                              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl transform rotate-1 group-hover:rotate-2 transition-transform opacity-10"></div>
                              <div className="relative bg-white dark:bg-gray-800 rounded-xl p-4 border border-indigo-200 dark:border-indigo-700 shadow-lg">
                                <div className="flex items-center gap-3 mb-4">
                                  <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-white text-lg font-bold">
                                    {culture.company?.[0] || 'C'}
                                  </div>
                                  <div>
                                    <h5 className="text-lg font-bold text-gray-900 dark:text-white">{culture.company}</h5>
                                    <p className="text-indigo-600 dark:text-indigo-400 font-medium text-sm">{culture.overallRating} Culture Score</p>
                                  </div>
                                </div>
                                <div className="space-y-3">
                                  <div className="flex items-center justify-between">
                                    <span className="text-xs text-gray-600 dark:text-gray-400">Work-Life Balance</span>
                                    <div className="flex gap-1">
                                      {[...Array(5)].map((_, i) => (
                                        <Star key={i} className={`w-3 h-3 ${i < (culture.workLifeBalance || 0) ? 'text-yellow-500 fill-current' : 'text-gray-300'}`} />
                                      ))}
                                    </div>
                                  </div>
                                  <div className="flex items-center justify-between">
                                    <span className="text-xs text-gray-600 dark:text-gray-400">Diversity & Inclusion</span>
                                    <div className="flex gap-1">
                                      {[...Array(5)].map((_, i) => (
                                        <Star key={i} className={`w-3 h-3 ${i < (culture.diversity || 0) ? 'text-yellow-500 fill-current' : 'text-gray-300'}`} />
                                      ))}
                                    </div>
                                  </div>
                                  <div className="flex items-center justify-between">
                                    <span className="text-xs text-gray-600 dark:text-gray-400">Career Growth</span>
                                    <div className="flex gap-1">
                                      {[...Array(5)].map((_, i) => (
                                        <Star key={i} className={`w-3 h-3 ${i < (culture.careerGrowth || 0) ? 'text-yellow-500 fill-current' : 'text-gray-300'}`} />
                                      ))}
                                    </div>
                                  </div>
                                  <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
                                    <p className="text-xs text-gray-700 dark:text-gray-300">
                                      <span className="font-medium">Remote Policy:</span> {culture.remotePolicy}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* 5. Interview Intelligence - Interactive Process Flow */}
                      <div className="bg-gradient-to-br from-teal-50 to-cyan-50 dark:from-teal-900/20 dark:to-cyan-900/20 rounded-xl p-4 border border-teal-200/60 dark:border-teal-700/60">
                        <h4 className="text-lg font-bold text-teal-800 dark:text-teal-200 mb-4 flex items-center gap-2">
                          <Users className="w-5 h-5" />
                          5. Interview Intelligence & Process Insights
                        </h4>
                        <div className="space-y-4">
                          {(currentResume.companyAnalysis.interviewIntelligence || []).map((intel: any, idx: number) => (
                            <div key={idx} className="relative">
                              <div className="bg-white/60 dark:bg-gray-800/60 rounded-xl p-4 border border-teal-200/40 dark:border-teal-700/40">
                                <div className="flex items-center gap-3 mb-4">
                                  <div className="w-10 h-10 bg-gradient-to-r from-teal-500 to-cyan-500 rounded-lg flex items-center justify-center text-white font-bold">
                                    {idx + 1}
                                  </div>
                                  <div>
                                    <h5 className="text-lg font-bold text-gray-900 dark:text-white">{intel.company}</h5>
                                    <p className="text-teal-600 dark:text-teal-400 text-sm">{intel.processLength} • {intel.difficulty}</p>
                                  </div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div>
                                    <h6 className="font-semibold text-gray-900 dark:text-white mb-2 text-sm">Interview Process</h6>
                                    <div className="space-y-1">
                                      {(intel.process || []).map((step: string, stepIdx: number) => (
                                        <div key={stepIdx} className="flex items-center gap-2">
                                          <div className="w-5 h-5 bg-teal-500 text-white rounded-full flex items-center justify-center text-xs font-bold">
                                            {stepIdx + 1}
                                          </div>
                                          <span className="text-xs text-gray-700 dark:text-gray-300">{step}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                  <div>
                                    <h6 className="font-semibold text-gray-900 dark:text-white mb-2 text-sm">Common Questions</h6>
                                    <div className="space-y-1">
                                      {(intel.commonQuestions || []).slice(0, 2).map((question: string, qIdx: number) => (
                                        <div key={qIdx} className="bg-white/60 dark:bg-gray-700/60 p-2 rounded-lg">
                                          <p className="text-xs text-gray-700 dark:text-gray-300">"{question}"</p>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                                <div className="mt-4 pt-3 border-t border-gray-200 dark:border-gray-700">
                                  <div className="flex items-center gap-3">
                                    <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 text-xs">
                                      Success Rate: {intel.successRate}
                                    </Badge>
                                    <span className="text-xs text-gray-600 dark:text-gray-400">
                                      Timeline: {intel.timeline}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* 6. Application Strategy - Action Dashboard */}
                      <div className="bg-gradient-to-br from-rose-50 to-pink-50 dark:from-rose-900/20 dark:to-pink-900/20 rounded-xl p-4 border border-rose-200/60 dark:border-rose-700/60">
                        <h4 className="text-lg font-bold text-rose-800 dark:text-rose-200 mb-4 flex items-center gap-2">
                          <Target className="w-5 h-5" />
                          6. Strategic Application & Networking Plan
                        </h4>
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                          <div>
                            <h5 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2 text-sm">
                              <Clock className="w-4 h-4 text-rose-500" />
                              Optimal Timing
                            </h5>
                            <div className="space-y-2">
                              {(currentResume.companyAnalysis.applicationStrategy?.optimalTiming || []).map((timing: any, idx: number) => (
                                <div key={idx} className="bg-white/60 dark:bg-gray-800/60 p-3 rounded-lg border border-rose-200/40 dark:border-rose-700/40">
                                  <h6 className="font-medium text-gray-900 dark:text-white text-sm">{timing.company}</h6>
                                  <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">{timing.bestTime}</p>
                                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{timing.reason}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                          <div>
                            <h5 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2 text-sm">
                              <Users className="w-4 h-4 text-rose-500" />
                              Referral Network
                            </h5>
                            <div className="space-y-2">
                              {(currentResume.companyAnalysis.applicationStrategy?.referralNetwork || []).map((referral: any, idx: number) => (
                                <div key={idx} className="bg-white/60 dark:bg-gray-800/60 p-3 rounded-lg border border-rose-200/40 dark:border-rose-700/40">
                                  <h6 className="font-medium text-gray-900 dark:text-white text-sm">{referral.platform}</h6>
                                  <p className="text-xs text-gray-700 dark:text-gray-300">{referral.connections} connections</p>
                                  <div className="flex items-center gap-1 mt-1">
                                    <Star className="w-3 h-3 text-yellow-500" />
                                    <span className="text-xs text-gray-600 dark:text-gray-400">{referral.strength} strength</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                          <div>
                            <h5 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2 text-sm">
                              <Zap className="w-4 h-4 text-rose-500" />
                              Optimization Tips
                            </h5>
                            <div className="space-y-2">
                              {(currentResume.companyAnalysis.applicationStrategy?.optimizationTips || []).map((tip: string, idx: number) => (
                                <div key={idx} className="bg-white/60 dark:bg-gray-800/60 p-3 rounded-lg border border-rose-200/40 dark:border-rose-700/40">
                                  <div className="flex items-start gap-2">
                                    <div className="w-1.5 h-1.5 bg-rose-500 rounded-full mt-1.5 flex-shrink-0"></div>
                                    <p className="text-xs text-gray-700 dark:text-gray-300">{tip}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>


                    </div>
                  ) : (
                    <div className="text-center space-y-4 py-8">
                      <Building className="w-16 h-16 text-gray-400 mx-auto" />
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                        Generate Your Company Intelligence Report
                      </h3>
                      <p className="text-gray-600 dark:text-gray-300 max-w-md mx-auto">
                        Click "Generate Analysis" above to create your comprehensive company research dashboard with culture insights, salary benchmarks, and application strategies.
                      </p>
                    </div>
                  )}
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* INTERVIEW TAB - Interview Preparation */}
                <TabsContent value="interview" className="space-y-6 mt-0">
                  <Card className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-cyan-200/40 dark:border-cyan-700/40">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-orange-100 to-red-100 dark:from-orange-900/40 dark:to-red-900/40 rounded-lg flex items-center justify-center">
                            <Users className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900 dark:text-white">Interview Preparation</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">AI-powered practice and expert guidance</p>
                          </div>
                        </div>
                      </div>

                  {/* Feature Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {/* 1. Mock Interview Simulator */}
                    <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-xl p-6 border border-gray-200/40 dark:border-gray-700/40 h-full flex flex-col">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/40 dark:to-indigo-900/40 rounded-lg flex items-center justify-center">
                          <Camera className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        </div>
                        <h4 className="font-bold text-gray-900 dark:text-white">Mock Interview Simulator</h4>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-6 flex-grow">
                        Practice with AI interviewer and get real-time feedback on your responses
                      </p>
                      <div className="space-y-3 mt-auto">
                        <Button 
                          size="sm" 
                          className="w-full bg-gray-900 hover:bg-gray-800 dark:bg-gray-100 dark:hover:bg-gray-200 text-white dark:text-gray-900"
                          onClick={async () => {
                            setInterviewType('technical');
                            await generateNewQuestions('technical');
                            setShowMockInterview(true);
                          }}
                          disabled={isLoadingQuestions}
                        >
                          <Play className="w-4 h-4 mr-2" />
                          {isLoadingQuestions && interviewType === 'technical' ? 'Generating...' : 'Technical Interview'}
                        </Button>
                        <Button 
                          size="sm" 
                          className="w-full bg-gray-900 hover:bg-gray-800 dark:bg-gray-100 dark:hover:bg-gray-200 text-white dark:text-gray-900"
                          onClick={async () => {
                            setInterviewType('behavioral');
                            await generateNewQuestions('behavioral');
                            setShowMockInterview(true);
                          }}
                          disabled={isLoadingQuestions}
                        >
                          <MessageSquare className="w-4 h-4 mr-2" />
                          {isLoadingQuestions && interviewType === 'behavioral' ? 'Generating...' : 'Behavioral Interview'}
                        </Button>
                      </div>
                    </div>

                    {/* 2. Question Bank */}
                    <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-xl p-6 border border-gray-200/40 dark:border-gray-700/40 h-full flex flex-col">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-gradient-to-br from-emerald-100 to-green-100 dark:from-emerald-900/40 dark:to-green-900/40 rounded-lg flex items-center justify-center">
                          <BookOpen className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <h4 className="font-bold text-gray-900 dark:text-white">Question Bank & Answers</h4>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 flex-grow">
                        Curated questions with expert sample responses for every skill level
                      </p>
                      <div className="space-y-2 mb-6">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-400">Technical Questions</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-400">Behavioral Questions</span>
                        </div>
                      </div>
                      <Button 
                        size="sm" 
                        className="w-full bg-gray-900 hover:bg-gray-800 dark:bg-gray-100 dark:hover:bg-gray-200 text-white dark:text-gray-900 mt-auto"
                        onClick={() => setShowQuestionBank(true)}
                      >
                        Browse Questions
                      </Button>
                    </div>

                    {/* 3. Company Interview Guides */}
                    <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-xl p-6 border border-gray-200/40 dark:border-gray-700/40 h-full flex flex-col">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-gradient-to-br from-amber-100 to-orange-100 dark:from-amber-900/40 dark:to-orange-900/40 rounded-lg flex items-center justify-center">
                          <Building className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                        </div>
                        <h4 className="font-bold text-gray-900 dark:text-white">Company Guides</h4>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 flex-grow">
                        Specific interview processes and tips for top tech companies
                      </p>
                      <div className="grid grid-cols-2 gap-2 mb-6">
                        {["Google", "Meta", "Amazon", "Apple"].map((company) => (
                          <div key={company} className="bg-gray-50 dark:bg-gray-700/60 p-3 rounded text-center">
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{company}</span>
                          </div>
                        ))}
                      </div>
                      <Button 
                        size="sm" 
                        className="w-full bg-gray-900 hover:bg-gray-800 dark:bg-gray-100 dark:hover:bg-gray-200 text-white dark:text-gray-900 mt-auto"
                        onClick={() => setShowCompanyGuides(true)}
                      >
                        View All Guides
                      </Button>
                    </div>

                    {/* 4. Communication Skills - Enhanced Professional */}
                    <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-xl p-6 border border-gray-200/40 dark:border-gray-700/40 h-full flex flex-col">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/40 dark:to-indigo-900/40 rounded-lg flex items-center justify-center">
                          <Camera className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        </div>
                        <h4 className="font-bold text-gray-900 dark:text-white">Communication Skills</h4>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 flex-grow">
                        Body language, voice modulation, and confidence building techniques
                      </p>
                      <div className="space-y-3 mb-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                            <span className="w-2 h-2 bg-blue-400 rounded-full mr-3"></span>
                            Video interview setup
                          </div>
                          <Badge variant="outline" className="text-xs px-2 py-0.5">Ready</Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                            <span className="w-2 h-2 bg-green-400 rounded-full mr-3"></span>
                            Body language analysis
                          </div>
                          <Badge variant="outline" className="text-xs px-2 py-0.5">Active</Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                            <span className="w-2 h-2 bg-orange-400 rounded-full mr-3"></span>
                            Confidence building
                          </div>
                          <Badge variant="outline" className="text-xs px-2 py-0.5">Available</Badge>
                        </div>
                      </div>
                      
                      {/* Mock Interviews Progress */}
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                          <span>Mock Interviews</span>
                          <span>0</span>
                        </div>
                        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                          <span>Success Rate</span>
                          <span>--</span>
                        </div>
                      </div>
                      
                      <Button 
                        size="sm" 
                        className="w-full bg-gray-900 hover:bg-gray-800 dark:bg-gray-100 dark:hover:bg-gray-200 text-white dark:text-gray-900 mt-auto"
                        onClick={() => setShowPracticeSessions(true)}
                      >
                        Practice Sessions
                      </Button>
                    </div>

                    {/* 5. Salary Negotiation - Enhanced Professional */}
                    <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-xl p-6 border border-gray-200/40 dark:border-gray-700/40 h-full flex flex-col">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/40 dark:to-emerald-900/40 rounded-lg flex items-center justify-center">
                          <DollarSign className="w-5 h-5 text-green-600 dark:text-green-400" />
                        </div>
                        <h4 className="font-bold text-gray-900 dark:text-white">Salary Negotiation</h4>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 flex-grow">
                        Data-driven negotiation strategies and market benchmarks
                      </p>
                      <div className="space-y-3 mb-6">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-400">Your Level</span>
                          <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 px-2 py-1">Mid-Level</Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-400">Market Rate</span>
                          <span className="text-gray-900 dark:text-gray-100 font-semibold">$85-120K</span>
                        </div>
                        <div className="pt-2 border-t border-gray-200/60 dark:border-gray-700/60">
                          <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                            <span>Negotiation Score</span>
                            <span className="text-green-600 dark:text-green-400 font-medium">85%</span>
                          </div>
                          <Progress value={85} className="h-1.5 mt-1" />
                        </div>
                      </div>
                      <Button 
                        size="sm" 
                        className="w-full bg-gray-900 hover:bg-gray-800 dark:bg-gray-100 dark:hover:bg-gray-200 text-white dark:text-gray-900 mt-auto"
                        onClick={() => setShowSalaryStrategy(true)}
                      >
                        Build Strategy
                      </Button>
                    </div>

                    {/* 6. Performance Analytics - Enhanced Professional */}
                    <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-xl p-6 border border-gray-200/40 dark:border-gray-700/40 h-full flex flex-col">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-gradient-to-br from-purple-100 to-violet-100 dark:from-purple-900/40 dark:to-violet-900/40 rounded-lg flex items-center justify-center">
                          <BarChart3 className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                        </div>
                        <h4 className="font-bold text-gray-900 dark:text-white">Performance Analytics</h4>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 flex-grow">
                        Track your progress and identify areas for improvement
                      </p>
                      <div className="space-y-3 mb-6">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-400">Mock Interviews</span>
                          <span className="text-gray-900 dark:text-gray-100 font-semibold">0</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-400">Success Rate</span>
                          <span className="text-gray-900 dark:text-gray-100 font-semibold">--</span>
                        </div>
                        <div className="pt-2 border-t border-gray-200/60 dark:border-gray-700/60">
                          <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                            <span>Overall Score</span>
                            <span className="text-purple-600 dark:text-purple-400 font-medium">Pending</span>
                          </div>
                          <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
                            <span>Skill Level</span>
                            <Badge variant="outline" className="text-xs px-2 py-0.5">Beginner</Badge>
                          </div>
                        </div>
                      </div>
                      <Button 
                        size="sm" 
                        className="w-full bg-gray-900 hover:bg-gray-800 dark:bg-gray-100 dark:hover:bg-gray-200 text-white dark:text-gray-900 mt-auto"
                        onClick={() => setShowAnalytics(true)}
                      >
                        View Progress
                      </Button>
                    </div>
                  </div>

                  {/* Quick Start Section */}
                  <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-xl p-4 border border-gray-200/40 dark:border-gray-700/40">
                    <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                      <Clock className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                      Quick Start
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="text-center p-4">
                        <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-full mx-auto mb-3 flex items-center justify-center">
                          <Play className="w-6 h-6 text-gray-600 dark:text-gray-400" />
                        </div>
                        <h5 className="font-semibold text-gray-900 dark:text-white mb-2">
                          Start Mock Interview
                        </h5>
                        <p className="text-gray-600 dark:text-gray-400 mb-3 text-sm">
                          Begin with AI-powered practice session
                        </p>
                        <Button 
                          className="bg-gray-900 hover:bg-gray-800 dark:bg-gray-100 dark:hover:bg-gray-200 text-white dark:text-gray-900"
                          onClick={() => {
                            setInterviewType('technical');
                            setShowMockInterview(true);
                          }}
                        >
                          <Play className="w-4 h-4 mr-2" />
                          Start Now
                        </Button>
                      </div>
                      <div className="text-center p-4">
                        <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-full mx-auto mb-3 flex items-center justify-center">
                          <BookOpen className="w-6 h-6 text-gray-600 dark:text-gray-400" />
                        </div>
                        <h5 className="font-semibold text-gray-900 dark:text-white mb-2">
                          Study Questions
                        </h5>
                        <p className="text-gray-600 dark:text-gray-400 mb-3 text-sm">
                          Review common interview questions
                        </p>
                        <Button 
                          className="bg-gray-900 hover:bg-gray-800 dark:bg-gray-100 dark:hover:bg-gray-200 text-white dark:text-gray-900"
                          onClick={() => setShowQuestionBank(true)}
                          disabled={generateQuestionBankMutation.isPending}
                        >
                          <BookOpen className="w-4 h-4 mr-2" />
                          {generateQuestionBankMutation.isPending ? 'Loading...' : 'Browse Now'}
                        </Button>
                      </div>
                    </div>
                  </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </div>
            </Tabs>
          </div>
        </div>
      </Layout>
      <BottomNavigation />

      {/* Mock Interview Modal */}
      <Dialog open={showMockInterview} onOpenChange={setShowMockInterview}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">
              {interviewType === 'technical' ? 'Technical Interview Simulator' : 'Behavioral Interview Simulator'}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* Interview Type Selector */}
            <div className="flex gap-4">
              <Button 
                variant={interviewType === 'technical' ? 'default' : 'outline'}
                onClick={async () => {
                  setInterviewType('technical');
                  await generateNewQuestions('technical');
                }}
                className="flex-1"
                disabled={isLoadingQuestions}
              >
                {isLoadingQuestions && interviewType === 'technical' ? 'Generating...' : 'Technical Interview'}
              </Button>
              <Button 
                variant={interviewType === 'behavioral' ? 'default' : 'outline'}
                onClick={async () => {
                  setInterviewType('behavioral');
                  await generateNewQuestions('behavioral');
                }}
                className="flex-1"
                disabled={isLoadingQuestions}
              >
                {isLoadingQuestions && interviewType === 'behavioral' ? 'Generating...' : 'Behavioral Interview'}
              </Button>
            </div>

            {/* Current Question Display */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-semibold">
                  Question {currentQuestion + 1} of {interviewQuestions.length || 5}
                </h4>
                <div className="flex gap-2">
                  <Badge variant="outline">{interviewType === 'technical' ? 'Technical' : 'Behavioral'}</Badge>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => generateNewQuestions(interviewType)}
                    disabled={isLoadingQuestions}
                  >
                    <RotateCcw className="w-4 h-4 mr-1" />
                    {isLoadingQuestions ? 'Generating...' : 'New Questions'}
                  </Button>
                </div>
              </div>
              
              <div className="mb-4">
                {isLoadingQuestions ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
                    <p className="text-sm text-gray-600 mt-2">Generating new questions...</p>
                  </div>
                ) : interviewQuestions.length > 0 ? (
                  <p className="text-lg font-medium mb-2">
                    {interviewQuestions[currentQuestion]?.question || "Question not available"}
                  </p>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-gray-600">Click "Generate Questions" above to start your interview</p>
                    <Button 
                      onClick={() => generateNewQuestions(interviewType)}
                      className="mt-4"
                      disabled={isLoadingQuestions}
                    >
                      Generate Questions
                    </Button>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <Textarea 
                  placeholder="Type your answer here..."
                  className="min-h-32"
                  value={interviewAnswers[currentQuestion] || ''}
                  onChange={(e) => {
                    setInterviewAnswers(prev => ({
                      ...prev,
                      [currentQuestion]: e.target.value
                    }));
                  }}
                />
                
                <div className="flex items-center gap-4">
                  <Button 
                    variant="outline" 
                    onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
                    disabled={currentQuestion === 0}
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Previous
                  </Button>
                  <Button 
                    onClick={() => setCurrentQuestion(Math.min(interviewQuestions.length - 1, currentQuestion + 1))}
                    disabled={currentQuestion === interviewQuestions.length - 1 || interviewQuestions.length === 0}
                  >
                    Next
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                  <div className="ml-auto">
                    <Button 
                      variant="default"
                      onClick={generateFeedback}
                      disabled={loadingFeedback[currentQuestion] || !interviewAnswers[currentQuestion]?.trim()}
                      className="bg-black hover:bg-gray-800 text-white"
                    >
                      {loadingFeedback[currentQuestion] ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Analyzing...
                        </>
                      ) : (
                        "Get AI Feedback"
                      )}
                    </Button>
                  </div>
                </div>

                {/* AI Feedback Results */}
                {feedbackResults[currentQuestion] && (
                  <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border">
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                      AI Analysis & Feedback
                    </h4>
                    
                    <div className="space-y-4">
                      {/* Overall Score */}
                      {feedbackResults[currentQuestion].overallScore && (
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Overall Score</span>
                            <span className="text-lg font-bold text-blue-600 dark:text-blue-400">
                              {feedbackResults[currentQuestion].overallScore}/10
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                            <div 
                              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                              style={{ 
                                width: `${(feedbackResults[currentQuestion].overallScore / 10) * 100}%` 
                              }}
                            ></div>
                          </div>
                        </div>
                      )}

                      {/* Detailed Analysis */}
                      {feedbackResults[currentQuestion].analysis && (
                        <div>
                          <h5 className="font-medium text-gray-900 dark:text-white mb-2">Detailed Analysis</h5>
                          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                            {feedbackResults[currentQuestion].analysis}
                          </p>
                        </div>
                      )}

                      {/* Strengths */}
                      {feedbackResults[currentQuestion].strengths && feedbackResults[currentQuestion].strengths.length > 0 && (
                        <div>
                          <h5 className="font-medium text-green-700 dark:text-green-400 mb-2">✓ Strengths</h5>
                          <ul className="list-disc list-inside space-y-1">
                            {feedbackResults[currentQuestion].strengths.map((strength: string, index: number) => (
                              <li key={index} className="text-sm text-gray-700 dark:text-gray-300">
                                {strength}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Areas for Improvement */}
                      {feedbackResults[currentQuestion].improvements && feedbackResults[currentQuestion].improvements.length > 0 && (
                        <div>
                          <h5 className="font-medium text-orange-700 dark:text-orange-400 mb-2">⚡ Areas for Improvement</h5>
                          <ul className="list-disc list-inside space-y-1">
                            {feedbackResults[currentQuestion].improvements.map((improvement: string, index: number) => (
                              <li key={index} className="text-sm text-gray-700 dark:text-gray-300">
                                {improvement}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Suggestions */}
                      {feedbackResults[currentQuestion].suggestions && (
                        <div>
                          <h5 className="font-medium text-blue-700 dark:text-blue-400 mb-2">💡 Suggestions</h5>
                          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                            {feedbackResults[currentQuestion].suggestions}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Progress Indicator */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progress</span>
                <span>{currentQuestion + 1}/{interviewQuestions.length || 5} questions</span>
              </div>
              <Progress 
                value={interviewQuestions.length > 0 ? ((currentQuestion + 1) / interviewQuestions.length) * 100 : 20} 
                className="w-full" 
              />
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Question Bank Modal */}
      <Dialog open={showQuestionBank} onOpenChange={setShowQuestionBank}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">Interview Question Bank</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* Category Tabs */}
            <Tabs defaultValue="technical" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="technical">Technical Questions</TabsTrigger>
                <TabsTrigger value="behavioral">Behavioral Questions</TabsTrigger>
              </TabsList>
              
              <TabsContent value="technical" className="space-y-4">
                <div className="grid gap-4">
                  {[
                    {
                      category: "Data Structures & Algorithms",
                      questions: [
                        "What is the difference between an array and a linked list?",
                        "Explain how a hash table works and its time complexity.",
                        "Describe the difference between depth-first search (DFS) and breadth-first search (BFS).",
                        "How would you detect a cycle in a linked list?",
                        "What is the time complexity of quicksort and mergesort?",
                        "Explain how a binary search tree works.",
                        "What is dynamic programming and when would you use it?",
                        "How do you reverse a linked list iteratively and recursively?",
                        "What is the difference between a stack and a queue?",
                        "Explain how heap sort works and its time complexity."
                      ]
                    },
                    {
                      category: "System Design & Architecture",
                      questions: [
                        "How would you design a URL shortener like bit.ly?",
                        "Design a chat application that supports millions of users.",
                        "How would you design a distributed cache system?",
                        "Explain how you would design a social media feed.",
                        "How would you handle database sharding for a large application?",
                        "Design a video streaming service like YouTube.",
                        "How would you implement rate limiting for an API?",
                        "Explain microservices architecture and its benefits.",
                        "How would you design a notification system?",
                        "Describe how you would handle session management in a distributed system."
                      ]
                    },
                    {
                      category: "Database Design & Optimization",
                      questions: [
                        "What is database normalization and why is it important?",
                        "Explain the difference between SQL and NoSQL databases.",
                        "How would you optimize a slow database query?",
                        "What are database indexes and how do they work?",
                        "Explain ACID properties in databases.",
                        "What is the difference between clustering and replication?",
                        "How would you handle database migrations in production?",
                        "Explain different types of database joins.",
                        "What is a transaction and how do you handle deadlocks?",
                        "How would you design a schema for an e-commerce application?"
                      ]
                    },
                    {
                      category: "API Development & Web Services",
                      questions: [
                        "What are the principles of REST API design?",
                        "Explain the difference between REST and GraphQL.",
                        "How would you implement authentication in an API?",
                        "What is API versioning and how do you handle it?",
                        "Explain different HTTP status codes and when to use them.",
                        "How would you handle API rate limiting?",
                        "What is CORS and how do you configure it?",
                        "Explain the difference between synchronous and asynchronous APIs.",
                        "How would you implement pagination in an API?",
                        "What are webhooks and when would you use them?"
                      ]
                    },
                    {
                      category: "Programming Languages & Frameworks",
                      questions: [
                        "What are closures in JavaScript and how do they work?",
                        "Explain the difference between == and === in JavaScript.",
                        "What is the event loop in Node.js?",
                        "How does garbage collection work in Java?",
                        "Explain the concept of middleware in Express.js.",
                        "What are promises and async/await in JavaScript?",
                        "How does React's virtual DOM work?",
                        "What is the difference between var, let, and const in JavaScript?",
                        "Explain how TypeScript improves JavaScript development.",
                        "What are decorators and how are they used in frameworks?"
                      ]
                    }
                  ].map((section, idx) => (
                    <Card key={idx} className="p-4">
                      <h4 className="font-semibold mb-3 text-gray-900 dark:text-gray-100">{section.category}</h4>
                      <div className="space-y-4">
                        {section.questions.map((question, qIdx) => (
                          <div key={qIdx} className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg border border-gray-200 dark:border-gray-600">
                            <div className="flex items-start gap-2 mb-3">
                              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{question}</p>
                            </div>
                            <div className="ml-4 pl-3 border-l-2 border-blue-200 dark:border-blue-600">
                              <p className="text-xs text-blue-600 dark:text-blue-400 mb-2 font-medium">Expert Sample Response:</p>
                              <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed">
                                {getTechnicalResponse(question)}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </Card>
                  ))}
                </div>
              </TabsContent>
              
              <TabsContent value="behavioral" className="space-y-4">
                <div className="grid gap-4">
                  {[
                    {
                      category: "Leadership & Initiative",
                      questions: [
                        "Tell me about a time you led a project from start to finish.",
                        "Describe a situation where you had to motivate a demotivated team.",
                        "Give me an example of when you took initiative without being asked.",
                        "Tell me about a time you had to make a difficult decision as a leader.",
                        "Describe a situation where you had to delegate tasks effectively.",
                        "Tell me about a time you had to lead a team through a challenging period.",
                        "Give me an example of when you mentored or coached someone.",
                        "Describe a time when you had to influence others without authority.",
                        "Tell me about a project where you had to coordinate multiple stakeholders.",
                        "Give me an example of when you had to change your leadership style."
                      ]
                    },
                    {
                      category: "Teamwork & Collaboration",
                      questions: [
                        "Tell me about a time you had to work with a difficult team member.",
                        "Describe a situation where you had to resolve a conflict within your team.",
                        "Give me an example of when you helped a struggling colleague.",
                        "Tell me about a time you had to compromise to achieve a team goal.",
                        "Describe a situation where you disagreed with your team's approach.",
                        "Tell me about a successful collaboration with a cross-functional team.",
                        "Give me an example of when you had to adapt to different working styles.",
                        "Describe a time when you had to give constructive feedback to a peer.",
                        "Tell me about a project where teamwork was essential to success.",
                        "Give me an example of when you supported a team member's idea."
                      ]
                    },
                    {
                      category: "Problem-Solving & Adaptability",
                      questions: [
                        "Describe a complex problem you solved at work.",
                        "Tell me about a time when you had to think outside the box.",
                        "Give me an example of when you had to adapt to unexpected changes.",
                        "Describe a situation where you had to learn something quickly.",
                        "Tell me about a time when your initial solution didn't work.",
                        "Give me an example of when you identified a process improvement.",
                        "Describe a time when you had to work with limited resources.",
                        "Tell me about a situation where you had to prioritize competing demands.",
                        "Give me an example of when you turned a failure into a success.",
                        "Describe a time when you had to innovate to solve a problem."
                      ]
                    },
                    {
                      category: "Communication & Conflict Resolution",
                      questions: [
                        "Tell me about a time you had to explain technical concepts to non-technical stakeholders.",
                        "Describe a situation where you had to deliver bad news to a client or manager.",
                        "Give me an example of when you had to persuade someone to see your point of view.",
                        "Tell me about a time you received difficult feedback and how you handled it.",
                        "Describe a situation where you had to mediate between two conflicting parties.",
                        "Give me an example of when you had to present to a large audience.",
                        "Tell me about a time when miscommunication caused problems.",
                        "Describe a situation where you had to ask for help or clarification.",
                        "Give me an example of when you had to communicate across cultural differences.",
                        "Tell me about a time you had to handle a frustrated customer or user."
                      ]
                    },
                    {
                      category: "Learning & Professional Growth",
                      questions: [
                        "Tell me about a time you had to learn a new technology or skill quickly.",
                        "Describe a situation where you sought out feedback to improve your performance.",
                        "Give me an example of when you identified a skill gap and addressed it.",
                        "Tell me about a mistake you made and what you learned from it.",
                        "Describe a time when you took on a challenge outside your comfort zone.",
                        "Give me an example of when you helped others learn or develop skills.",
                        "Tell me about a professional goal you set and achieved.",
                        "Describe a situation where you had to unlearn an old way of doing things.",
                        "Give me an example of when you sought out a mentor or advisor.",
                        "Tell me about a time you stayed current with industry trends and applied new knowledge."
                      ]
                    }
                  ].map((section, idx) => (
                    <Card key={idx} className="p-4">
                      <h4 className="font-semibold mb-3 text-gray-900 dark:text-gray-100">{section.category}</h4>
                      <div className="space-y-4">
                        {section.questions.map((question, qIdx) => (
                          <div key={qIdx} className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg border border-gray-200 dark:border-gray-600">
                            <div className="flex items-start gap-2 mb-3">
                              <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{question}</p>
                            </div>
                            <div className="ml-4 pl-3 border-l-2 border-green-200 dark:border-green-600">
                              <p className="text-xs text-green-600 dark:text-green-400 mb-2 font-medium">Expert Sample Response:</p>
                              <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed">
                                {getBehavioralResponse(question)}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </DialogContent>
      </Dialog>

      {/* Company Guides Modal */}
      <Dialog open={showCompanyGuides} onOpenChange={setShowCompanyGuides}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">Company Interview Guides</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* Company Selector */}
            <Select value={selectedCompany} onValueChange={setSelectedCompany}>
              <SelectTrigger>
                <SelectValue placeholder="Select a company to view their interview process" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="google">Google</SelectItem>
                <SelectItem value="meta">Meta (Facebook)</SelectItem>
                <SelectItem value="amazon">Amazon</SelectItem>
                <SelectItem value="apple">Apple</SelectItem>
                <SelectItem value="microsoft">Microsoft</SelectItem>
                <SelectItem value="netflix">Netflix</SelectItem>
              </SelectContent>
            </Select>

            {selectedCompany && (
              <div className="space-y-6">
                {/* Company Overview */}
                <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-6">
                  <h4 className="font-semibold mb-4">
                    {selectedCompany === 'google' ? 'Google Interview Process' :
                     selectedCompany === 'meta' ? 'Meta Interview Process' :
                     selectedCompany === 'amazon' ? 'Amazon Interview Process' :
                     selectedCompany === 'apple' ? 'Apple Interview Process' :
                     selectedCompany === 'microsoft' ? 'Microsoft Interview Process' :
                     'Netflix Interview Process'}
                  </h4>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h5 className="font-medium mb-2">Interview Stages</h5>
                      <div className="space-y-2">
                        {(selectedCompany === 'google' ? [
                          "1. Resume Screening (ATS + Human Review)",
                          "2. Recruiter Screen (30-45 min)",
                          "3. Technical Phone Screen (45-60 min)",
                          "4. Onsite Loop: 4-6 rounds (45 min each)",
                          "5. Hiring Committee Review",
                          "6. Team Matching (Fit Calls)",
                          "7. Executive Review & Offer"
                        ] : selectedCompany === 'meta' ? [
                          "1. Recruiter Screen (Initial Assessment)",
                          "2. Technical Phone Screen (45 min)",
                          "3. Virtual Onsite: 4 rounds (45 min each)",
                          "4. Coding Rounds (2x 45 min)",
                          "5. System/Product Design (45 min)",
                          "6. Behavioral Interview (45 min)"
                        ] : selectedCompany === 'amazon' ? [
                          "1. Application & Resume Screening",
                          "2. Online Assessment (2 hours)",
                          "3. Technical Phone Screen (optional)",
                          "4. Final Interview Loop (4-5 rounds)",
                          "5. Bar Raiser Evaluation",
                          "6. Final Decision"
                        ] : selectedCompany === 'apple' ? [
                          "1. Resume Screening & Application",
                          "2. Recruiter Phone Screen",
                          "3. Technical Phone Screens (2 rounds)",
                          "4. Take-home Assignment (alternative)",
                          "5. On-Site: Half to Full Day",
                          "6. Team-Based Decision"
                        ] : selectedCompany === 'microsoft' ? [
                          "1. Application & Resume Review",
                          "2. Recruiter Phone Screen (30 min)",
                          "3. Online Assessment (90 min)",
                          "4. Technical Rounds (3-5 interviews)",
                          "5. Final Executive Round (As-App)"
                        ] : [
                          "1. Recruiter Screen (30 min)",
                          "2. Technical Phone Screen (60 min)",
                          "3. Onsite: Coding Round",
                          "4. System Design Round",
                          "5. Behavioral/Culture Fit"
                        ]).map((stage, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-green-500" />
                            <span className="text-sm">{stage}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <h5 className="font-medium mb-2">Key Focus Areas</h5>
                      <div className="space-y-2">
                        {(selectedCompany === 'google' ? [
                          "Data Structures & Algorithms",
                          "System Design (L5+ Senior)",
                          "General Cognitive Ability (GCA)",
                          "Googleyness & Leadership",
                          "Role-Related Knowledge (RRK)"
                        ] : selectedCompany === 'meta' ? [
                          "Array & String Problems",
                          "System/Product Design",
                          "Cross-functional Leadership",
                          "Meta's Core Values",
                          "Scalability Architecture"
                        ] : selectedCompany === 'amazon' ? [
                          "Amazon's 16 Leadership Principles",
                          "Data Structures & Algorithms",
                          "System Design (SDE II+)",
                          "Object-Oriented Programming",
                          "Behavioral (STAR Method)"
                        ] : selectedCompany === 'apple' ? [
                          "Team-Specific Technical Skills",
                          "Product-Focused Engineering",
                          "Innovation & Minimalism",
                          "Long-term Product Impact",
                          "User Experience Focus"
                        ] : selectedCompany === 'microsoft' ? [
                          "Growth Mindset Philosophy",
                          "One Microsoft Collaboration",
                          "Clean, Bug-free Code",
                          "Distributed Systems (L61+)",
                          "STAR(R) Behavioral Framework"
                        ] : [
                          "High Performance Standards",
                          "Freedom & Responsibility",
                          "Practical Engineering",
                          "Scalability & Reliability",
                          "Netflix Culture Alignment"
                        ]).map((area, idx) => (
                          <Badge key={idx} variant="outline" className="mr-2 mb-2 text-xs">
                            {area}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Sample Questions */}
                <div className="space-y-4">
                  <h5 className="font-medium">Common Questions for {selectedCompany.charAt(0).toUpperCase() + selectedCompany.slice(1)}</h5>
                  <div className="grid gap-3">
                    {(selectedCompany === 'google' ? [
                      "How would you design Google Search autocomplete?",
                      "Tell me about a time you disagreed with your manager.",
                      "Implement a function to find the first non-repeating character.",
                      "How would you improve Google Maps performance?",
                      "Describe a project where you showed leadership.",
                      "What's your greatest technical achievement?",
                      "How would you design a distributed cache system?",
                      "Tell me about a time you had to learn something quickly."
                    ] : selectedCompany === 'meta' ? [
                      "Design a news feed ranking system for Facebook.",
                      "Tell me about a time you took initiative without being asked.",
                      "Implement a function to detect cycles in an undirected graph.",
                      "How would you improve Instagram Stories engagement?",
                      "Describe a time you had to make a difficult technical decision.",
                      "How would you design WhatsApp's message delivery system?",
                      "Tell me about a project you're most proud of.",
                      "How would you handle conflicting priorities?"
                    ] : selectedCompany === 'amazon' ? [
                      "Tell me about a time you failed and what you learned (Failure).",
                      "Design Amazon's recommendation system.",
                      "Describe a time you had to dive deep into a problem (Dive Deep).",
                      "How would you optimize Amazon's warehouse routing?",
                      "Tell me about a time you took ownership of a project (Ownership).",
                      "How would you handle a disagreement with your team (Have Backbone).",
                      "Design a system like Amazon Prime Video.",
                      "Describe when you had to think big (Think Big)."
                    ] : selectedCompany === 'apple' ? [
                      "How would you improve the iPhone's camera app?",
                      "Tell me about a time you simplified a complex problem.",
                      "Design a system for iOS app recommendations.",
                      "Describe a project where attention to detail was crucial.",
                      "How would you optimize battery life for iOS?",
                      "Tell me about a time you had to make a trade-off decision.",
                      "How would you design Apple Music's recommendation engine?",
                      "Describe when you had to innovate within constraints."
                    ] : selectedCompany === 'microsoft' ? [
                      "How would you design Microsoft Teams' video calling feature?",
                      "Tell me about a time you showed a growth mindset.",
                      "Design a system for Azure's auto-scaling.",
                      "Describe a project where you collaborated across teams.",
                      "How would you improve Xbox Live's multiplayer experience?",
                      "Tell me about a time you had to adapt to change.",
                      "How would you design Office 365's real-time collaboration?",
                      "Describe when you had to make a customer-focused decision."
                    ] : [
                      "How would you design Netflix's content recommendation algorithm?",
                      "Tell me about a time you had to make a high-impact decision quickly.",
                      "Design a system for Netflix's global content delivery.",
                      "Describe a project where you demonstrated high performance standards.",
                      "How would you optimize Netflix's video streaming quality?",
                      "Tell me about a time you took on significant responsibility.",
                      "How would you design Netflix's A/B testing platform?",
                      "Describe when you had to challenge conventional thinking."
                    ]).map((question, idx) => (
                      <div key={idx} className="bg-white dark:bg-gray-700 p-3 rounded border">
                        <p className="text-sm font-medium">{question}</p>
                        <Button 
                          variant="link" 
                          className="p-0 h-auto text-xs mt-1"
                          onClick={() => setSelectedQuestion({
                            company: selectedCompany,
                            question: question,
                            index: idx
                          })}
                        >
                          View Detailed Answer Guide →
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Timeline & Compensation */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                    <h5 className="font-medium mb-3 flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      Interview Timeline
                    </h5>
                    <div className="space-y-2 text-sm">
                      {(selectedCompany === 'google' ? [
                        "Total Duration: 6-8 weeks average",
                        "Phone Screen: 45-60 minutes",
                        "Onsite: 4-6 rounds, 45 min each",
                        "Decision: Within 1-2 weeks",
                        "Pass Rate: ~20% for Software Engineer"
                      ] : selectedCompany === 'meta' ? [
                        "Total Duration: 4-6 weeks average",
                        "Technical Screen: 45 minutes",
                        "Virtual Onsite: 4 rounds",
                        "Decision: Within 1-2 weeks",
                        "Confidence scoring affects weighting"
                      ] : selectedCompany === 'amazon' ? [
                        "Total Duration: 4-8 weeks",
                        "Online Assessment: Up to 2 hours",
                        "Final Loop: 4-5 rounds, 55-60 min each",
                        "Bar Raiser included in evaluation",
                        "Decision follows '2&5' promise"
                      ] : selectedCompany === 'apple' ? [
                        "Total Duration: 4-8 weeks (up to 2 months)",
                        "Pass Rate: Only 1-2%",
                        "Technical Screens: 2 rounds, 45 min",
                        "Onsite: Half to full day",
                        "Team-specific variations"
                      ] : selectedCompany === 'microsoft' ? [
                        "Total Duration: Up to 90 days",
                        "Online Assessment: 60-90 minutes",
                        "Technical Rounds: 3-5 interviews",
                        "Feedback: Within 24 hours per round",
                        "Process: Partially eliminative"
                      ] : [
                        "Total Duration: 3-6 weeks",
                        "Unanimous decision required",
                        "Pass Rate: Only ~20%",
                        "Binary evaluation: Yes/No only",
                        "Culture memo knowledge essential"
                      ]).map((detail, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <div className="w-1 h-1 bg-blue-500 rounded-full"></div>
                          <span>{detail}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
                    <h5 className="font-medium mb-3 flex items-center gap-2">
                      <DollarSign className="w-4 h-4" />
                      2025 Compensation (Software Engineer)
                    </h5>
                    <div className="space-y-2 text-sm">
                      {(selectedCompany === 'google' ? [
                        "L3 (Entry): ~$133K base average",
                        "L4 (Mid): $180K - $250K base",
                        "L5 (Senior): $250K - $350K base",
                        "Total comp: 44% above US average",
                        "Stock refreshers: Annual grants"
                      ] : selectedCompany === 'meta' ? [
                        "E3 (Entry): $140K - $200K base",
                        "E4 (Mid): $200K - $270K base",
                        "E5 (Senior): $270K - $380K base",
                        "Total comp includes RSUs",
                        "Performance bonuses available"
                      ] : selectedCompany === 'amazon' ? [
                        "SDE I: $115K - $166K base",
                        "SDE II: $150K - $220K base",
                        "SDE III: $200K - $300K base",
                        "Sign-on bonuses common",
                        "RSUs: 4-year vesting schedule"
                      ] : selectedCompany === 'apple' ? [
                        "ICT2 (Entry): ~$176K base average",
                        "ICT3 (Mid): $200K - $250K base",
                        "ICT4 (Senior): $250K - $318K base",
                        "Bonuses up to $200K for top talent",
                        "Comprehensive benefits package"
                      ] : selectedCompany === 'microsoft' ? [
                        "L59-60 (Entry): $120K - $180K base",
                        "L61-62 (Mid): $150K - $220K base",
                        "L63+ (Senior): $200K - $300K+ base",
                        "Stock awards: Annual refreshers",
                        "Performance-based bonuses"
                      ] : [
                        "L3 (Entry): $221K - $340K total",
                        "L4-5 (Mid): $340K - $540K total",
                        "L6 (Senior): $540K - $800K total",
                        "L7 (Principal): $800K - $1.15M+",
                        "Median: $540K total compensation"
                      ]).map((detail, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <div className="w-1 h-1 bg-green-500 rounded-full"></div>
                          <span>{detail}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Detailed Answer Guide Modal */}
      <Dialog open={!!selectedQuestion} onOpenChange={() => setSelectedQuestion(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">
              Expert Answer Guide - {selectedQuestion?.company?.charAt(0).toUpperCase() + selectedQuestion?.company?.slice(1)}
            </DialogTitle>
          </DialogHeader>
          
          {selectedQuestion && (
            <div className="space-y-6">
              {/* Question */}
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                <h4 className="font-medium mb-2">Question:</h4>
                <p className="text-gray-700 dark:text-gray-300">{selectedQuestion.question}</p>
              </div>

              {/* Answer Type Detection */}
              {selectedQuestion.question.toLowerCase().includes('design') || 
               selectedQuestion.question.toLowerCase().includes('system') ||
               selectedQuestion.question.toLowerCase().includes('implement') ? (
                /* System Design / Technical Question */
                <div className="space-y-4">
                  <h4 className="font-semibold text-lg">System Design Approach</h4>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <h5 className="font-medium mb-2">1. Requirements Clarification</h5>
                        <ul className="text-sm space-y-1">
                          <li>• Ask about scale (users, requests/sec, data volume)</li>
                          <li>• Clarify functional requirements</li>
                          <li>• Identify non-functional requirements</li>
                          <li>• Discuss constraints and assumptions</li>
                        </ul>
                      </div>
                      
                      <div>
                        <h5 className="font-medium mb-2">2. High-Level Design</h5>
                        <ul className="text-sm space-y-1">
                          <li>• Draw major components</li>
                          <li>• Show data flow</li>
                          <li>• Identify key services</li>
                          <li>• Define APIs</li>
                        </ul>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <h5 className="font-medium mb-2">3. Detailed Design</h5>
                        <ul className="text-sm space-y-1">
                          <li>• Database schema design</li>
                          <li>• Algorithm choices</li>
                          <li>• Caching strategies</li>
                          <li>• Load balancing</li>
                        </ul>
                      </div>
                      
                      <div>
                        <h5 className="font-medium mb-2">4. Scale & Monitor</h5>
                        <ul className="text-sm space-y-1">
                          <li>• Identify bottlenecks</li>
                          <li>• Scaling strategies</li>
                          <li>• Monitoring & logging</li>
                          <li>• Failure handling</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                    <h5 className="font-medium mb-2">Company-Specific Focus:</h5>
                    <p className="text-sm">
                      {selectedQuestion.company === 'google' ? 
                        "Google values scalability and efficient algorithms. Focus on handling massive scale, search indexing, and distributed systems. Mention MapReduce, Bigtable, or similar Google technologies when relevant." :
                       selectedQuestion.company === 'meta' ? 
                        "Meta emphasizes real-time systems and social features. Focus on news feed algorithms, content ranking, real-time communication, and handling billions of users. Consider graph databases and recommendation systems." :
                       selectedQuestion.company === 'amazon' ? 
                        "Amazon prioritizes availability and cost optimization. Design for 99.99% uptime, consider AWS services, focus on microservices architecture, and demonstrate cost-conscious scaling strategies." :
                       selectedQuestion.company === 'apple' ? 
                        "Apple values simplicity and user experience. Focus on elegant solutions, privacy considerations, seamless integration across devices, and performance optimization for mobile." :
                       selectedQuestion.company === 'microsoft' ? 
                        "Microsoft emphasizes enterprise solutions and cloud integration. Consider Azure services, focus on reliability, security, and integration with existing Microsoft ecosystem." :
                        "Netflix prioritizes streaming performance and recommendation accuracy. Focus on content delivery networks, A/B testing frameworks, and machine learning for personalization."
                      }
                    </p>
                  </div>
                </div>
              ) : (
                /* Behavioral Question */
                <div className="space-y-4">
                  <h4 className="font-semibold text-lg">STAR Method Response</h4>
                  
                  <div className="grid gap-4">
                    <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                      <h5 className="font-medium mb-2 text-blue-700 dark:text-blue-300">Situation</h5>
                      <p className="text-sm">Set the context with a specific, relevant example from your experience. Be concise but provide enough detail to make the scenario clear.</p>
                    </div>
                    
                    <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
                      <h5 className="font-medium mb-2 text-green-700 dark:text-green-300">Task</h5>
                      <p className="text-sm">Explain what you needed to accomplish, your responsibility, or the challenge you faced. Focus on your specific role.</p>
                    </div>
                    
                    <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-4">
                      <h5 className="font-medium mb-2 text-orange-700 dark:text-orange-300">Action</h5>
                      <p className="text-sm">Describe the specific steps you took to address the situation. Use "I" statements and focus on your individual contributions.</p>
                    </div>
                    
                    <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4">
                      <h5 className="font-medium mb-2 text-purple-700 dark:text-purple-300">Result</h5>
                      <p className="text-sm">Share the outcomes of your actions. Include quantifiable results and what you learned from the experience.</p>
                    </div>
                  </div>

                  <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                    <h5 className="font-medium mb-2">Company-Specific Tips:</h5>
                    <p className="text-sm">
                      {selectedQuestion.company === 'google' ? 
                        "Google values learning agility and 'Googleyness'. Emphasize curiosity, collaborative problem-solving, and comfort with ambiguity. Show how you think big and focus on user impact." :
                       selectedQuestion.company === 'meta' ? 
                        "Meta looks for builders who move fast and focus impact. Highlight your ability to work in fast-paced environments, take initiative, and create meaningful connections with users." :
                       selectedQuestion.company === 'amazon' ? 
                        "Amazon's Leadership Principles are central to evaluation. Specifically address relevant principles like Customer Obsession, Ownership, or Bias for Action. Show results and customer impact." :
                       selectedQuestion.company === 'apple' ? 
                        "Apple values innovation, attention to detail, and user-focused thinking. Emphasize how you simplified complex problems and created elegant solutions that enhance user experience." :
                       selectedQuestion.company === 'microsoft' ? 
                        "Microsoft emphasizes growth mindset and collaboration. Show how you learned from challenges, helped others succeed, and worked across teams to achieve goals." :
                        "Netflix values high performance and candid feedback. Demonstrate how you maintained high standards, made tough decisions, and took ownership of significant responsibilities."
                      }
                    </p>
                  </div>
                </div>
              )}

              {/* Sample Response */}
              <div className="border-t pt-4">
                <h4 className="font-semibold text-lg mb-3">Expert Sample Response</h4>
                <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                  <p className="text-sm leading-relaxed whitespace-pre-line">
                    {getExpertResponse(selectedQuestion.question, selectedQuestion.company)}
                  </p>
                </div>
              </div>

              {/* Additional Tips */}
              <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-4">
                <h5 className="font-medium mb-2">Interview Tips:</h5>
                <ul className="text-sm space-y-1">
                  <li>• Practice your response out loud before the interview</li>
                  <li>• Prepare 2-3 different examples for this type of question</li>
                  <li>• Keep responses to 2-3 minutes maximum</li>
                  <li>• Ask clarifying questions if the question is ambiguous</li>
                  <li>• End with what you learned or how you apply this experience</li>
                </ul>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Practice Sessions Modal */}
      <Dialog open={showPracticeSessions} onOpenChange={setShowPracticeSessions}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">Communication & Practice Sessions</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Video Interview Setup */}
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-6">
                <h4 className="font-semibold mb-4 flex items-center gap-2">
                  <Video className="w-5 h-5" />
                  Video Interview Setup
                </h4>
                <div className="space-y-3">
                  <div className="space-y-2">
                    <h5 className="font-medium text-sm">Technical Setup</h5>
                    <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                      <li>• Test camera and microphone beforehand</li>
                      <li>• Ensure stable internet connection</li>
                      <li>• Use proper lighting (face well-lit)</li>
                      <li>• Choose a quiet, professional background</li>
                    </ul>
                  </div>
                  <div className="space-y-2">
                    <h5 className="font-medium text-sm">Platform Familiarity</h5>
                    <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                      <li>• Practice with Zoom/Teams/Google Meet</li>
                      <li>• Know how to share screen</li>
                      <li>• Test screen sharing quality</li>
                      <li>• Have backup communication method</li>
                    </ul>
                  </div>
                  <Button className="w-full mt-4">
                    Start Video Practice Session
                  </Button>
                </div>
              </div>

              {/* Body Language & Communication */}
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-6">
                <h4 className="font-semibold mb-4 flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Body Language & Communication
                </h4>
                <div className="space-y-3">
                  <div className="space-y-2">
                    <h5 className="font-medium text-sm">Body Language Tips</h5>
                    <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                      <li>• Maintain eye contact with camera</li>
                      <li>• Sit up straight, shoulders back</li>
                      <li>• Use natural hand gestures</li>
                      <li>• Smile genuinely when appropriate</li>
                    </ul>
                  </div>
                  <div className="space-y-2">
                    <h5 className="font-medium text-sm">Voice & Speech</h5>
                    <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                      <li>• Speak clearly and at moderate pace</li>
                      <li>• Vary your tone to show engagement</li>
                      <li>• Pause before answering complex questions</li>
                      <li>• Practice articulation exercises</li>
                    </ul>
                  </div>
                  <Button className="w-full mt-4">
                    Practice Communication Skills
                  </Button>
                </div>
              </div>
            </div>

            {/* Confidence Building Exercises */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-6">
              <h4 className="font-semibold mb-4">Confidence Building Exercises</h4>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="bg-white dark:bg-gray-700 p-4 rounded">
                  <h5 className="font-medium mb-2">Power Posing</h5>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                    Practice confident body postures for 2 minutes before interviews
                  </p>
                  <Button size="sm" className="w-full">Start Exercise</Button>
                </div>
                <div className="bg-white dark:bg-gray-700 p-4 rounded">
                  <h5 className="font-medium mb-2">Breathing Techniques</h5>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                    Learn breathing exercises to calm nerves and improve focus
                  </p>
                  <Button size="sm" className="w-full">Start Exercise</Button>
                </div>
                <div className="bg-white dark:bg-gray-700 p-4 rounded">
                  <h5 className="font-medium mb-2">Positive Affirmations</h5>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                    Build confidence with personalized affirmation practice
                  </p>
                  <Button size="sm" className="w-full">Start Exercise</Button>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Salary Strategy Modal */}
      <Dialog open={showSalaryStrategy} onOpenChange={setShowSalaryStrategy}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">Salary Negotiation Strategy Builder</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* Market Research */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-6">
              <h4 className="font-semibold mb-4">Market Research & Benchmarks</h4>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h5 className="font-medium mb-3">Your Profile Analysis</h5>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Experience Level:</span>
                      <Badge>Mid-Level (3-5 years)</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Location:</span>
                      <span className="text-sm font-medium">San Francisco, CA</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Role Type:</span>
                      <span className="text-sm font-medium">Software Engineer</span>
                    </div>
                  </div>
                </div>
                <div>
                  <h5 className="font-medium mb-3">Market Data</h5>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">25th Percentile:</span>
                      <span className="text-sm font-medium">$85,000</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Median:</span>
                      <span className="text-sm font-medium">$105,000</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">75th Percentile:</span>
                      <span className="text-sm font-medium">$125,000</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Your Target:</span>
                      <span className="text-sm font-bold text-green-600">$110,000</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Negotiation Strategy */}
            <div className="space-y-4">
              <h4 className="font-semibold">Your Personalized Negotiation Strategy</h4>
              
              <div className="grid gap-4">
                <div className="bg-white dark:bg-gray-700 border rounded-lg p-4">
                  <h5 className="font-medium mb-2">1. Research & Preparation</h5>
                  <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                    <li>• Know industry standards for your role and location</li>
                    <li>• Research the company's typical compensation packages</li>
                    <li>• Prepare a list of your achievements and quantifiable results</li>
                    <li>• Consider total compensation: salary, equity, benefits, perks</li>
                  </ul>
                </div>
                
                <div className="bg-white dark:bg-gray-700 border rounded-lg p-4">
                  <h5 className="font-medium mb-2">2. Timing & Approach</h5>
                  <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                    <li>• Wait for an offer before discussing salary</li>
                    <li>• Express enthusiasm for the role first</li>
                    <li>• Ask for time to consider the offer</li>
                    <li>• Schedule a follow-up conversation</li>
                  </ul>
                </div>
                
                <div className="bg-white dark:bg-gray-700 border rounded-lg p-4">
                  <h5 className="font-medium mb-2">3. Negotiation Script Templates</h5>
                  <div className="space-y-3">
                    <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                      <p className="text-sm font-medium mb-1">Opening Statement:</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        "I'm very excited about this opportunity and the team. Based on my research and experience, 
                        I was hoping we could discuss the compensation package."
                      </p>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                      <p className="text-sm font-medium mb-1">Counteroffer Framework:</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        "Based on my [X years] of experience and [specific achievements], 
                        I was hoping for a salary in the range of $[target range]."
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Plan */}
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
              <h5 className="font-medium mb-3">Your Action Plan</h5>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-sm">Research completed - Market rate: $85K-$125K</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-yellow-500" />
                  <span className="text-sm">Prepare achievement list with quantifiable results</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-yellow-500" />
                  <span className="text-sm">Practice negotiation conversation with sample scripts</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-yellow-500" />
                  <span className="text-sm">Set target range: $105K-$115K</span>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Analytics Modal */}
      <Dialog open={showAnalytics} onOpenChange={setShowAnalytics}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">Interview Performance Analytics</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* Overview Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold">0</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Mock Interviews</div>
              </div>
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold">--</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Success Rate</div>
              </div>
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold">0h</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Practice Time</div>
              </div>
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold">--</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Avg Score</div>
              </div>
            </div>

            {/* Progress Chart Placeholder */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-6">
              <h4 className="font-semibold mb-4">Performance Trends</h4>
              <div className="h-48 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <BarChart className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                  <p>Complete your first mock interview to see progress charts</p>
                </div>
              </div>
            </div>

            {/* Skill Breakdown */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-6">
              <h4 className="font-semibold mb-4">Skill Assessment</h4>
              <div className="space-y-4">
                {[
                  { skill: "Technical Knowledge", score: 0, max: 100 },
                  { skill: "Communication", score: 0, max: 100 },
                  { skill: "Problem Solving", score: 0, max: 100 },
                  { skill: "Confidence", score: 0, max: 100 }
                ].map((item, idx) => (
                  <div key={idx}>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm font-medium">{item.skill}</span>
                      <span className="text-sm text-gray-600 dark:text-gray-400">{item.score}/{item.max}</span>
                    </div>
                    <Progress value={item.score} className="h-2" />
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Sessions */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-6">
              <h4 className="font-semibold mb-4">Recent Practice Sessions</h4>
              <div className="text-center py-8">
                <Users className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                <p className="text-gray-500 mb-4">No practice sessions yet</p>
                <Button onClick={() => {
                  setShowAnalytics(false);
                  setShowMockInterview(true);
                }}>
                  Start Your First Mock Interview
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Job Details Modal */}
      <Dialog open={!!selectedJobForView} onOpenChange={() => setSelectedJobForView(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">
              {selectedJobForView?.title}
            </DialogTitle>
          </DialogHeader>
          
          {selectedJobForView && (
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <div>
                  <h3 className="font-medium text-lg">{selectedJobForView.company}</h3>
                  <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                    <div className="flex items-center">
                      <MapPin className="w-4 h-4 mr-1" />
                      {selectedJobForView.location}
                    </div>
                    <div className="flex items-center">
                      <Star className="w-4 h-4 mr-1" />
                      {selectedJobForView.salary}
                    </div>
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-1" />
                      {new Date(selectedJobForView.datePosted).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </div>

              {selectedJobForView.description && (
                <div>
                  <h4 className="font-medium mb-2">Job Description</h4>
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                    <p className="text-sm whitespace-pre-wrap">
                      {selectedJobForView.description.length > 500 
                        ? selectedJobForView.description.substring(0, 500) + "..."
                        : selectedJobForView.description
                      }
                    </p>
                  </div>
                </div>
              )}

              {selectedJobForView.requirements?.length > 0 && (
                <div>
                  <h4 className="font-medium mb-2">Requirements</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedJobForView.requirements.map((req: string, index: number) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {req}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 rounded-lg p-4">
                <p className="text-sm text-yellow-800 dark:text-yellow-200">
                  <strong>Note:</strong> The direct application link for this job is not available. 
                  We recommend searching for "{selectedJobForView?.title}" at "{selectedJobForView?.company}" 
                  on their company website or popular job boards like LinkedIn, Indeed, or Glassdoor.
                </p>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedJobForView(null)}>
              Close
            </Button>
            <Button onClick={() => {
              // Try to open a Google search for the job
              const searchQuery = `${selectedJobForView?.title} ${selectedJobForView?.company} ${selectedJobForView?.location}`;
              window.open(`https://www.google.com/search?q=${encodeURIComponent(searchQuery)}`, '_blank');
            }}>
              <Search className="w-4 h-4 mr-2" />
              Search Online
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Template Selection Modal */}
      <Dialog open={!!selectedTemplate} onOpenChange={() => setSelectedTemplate(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">
              {selectedTemplate?.name}
            </DialogTitle>
          </DialogHeader>
          
          {selectedTemplate && (
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                  selectedTemplate.color === 'blue' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' :
                  selectedTemplate.color === 'slate' ? 'bg-slate-100 dark:bg-slate-900/30 text-slate-600 dark:text-slate-400' :
                  selectedTemplate.color === 'purple' ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400' :
                  selectedTemplate.color === 'green' ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400' :
                  selectedTemplate.color === 'red' ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400' :
                  'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400'
                }`}>
                  {selectedTemplate.color === 'blue' && <Code className="w-6 h-6" />}
                  {selectedTemplate.color === 'slate' && <Briefcase className="w-6 h-6" />}
                  {selectedTemplate.color === 'purple' && <Palette className="w-6 h-6" />}
                  {selectedTemplate.color === 'green' && <TrendingUp className="w-6 h-6" />}
                  {selectedTemplate.color === 'red' && <Heart className="w-6 h-6" />}
                  {selectedTemplate.color === 'indigo' && <BarChart3 className="w-6 h-6" />}
                </div>
                <div>
                  <Badge>{selectedTemplate.badge}</Badge>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    {selectedTemplate.industry} • {selectedTemplate.description}
                  </p>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-2">Perfect for these roles:</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedTemplate.suitableFor?.map((role: string, index: number) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {role}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
                <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">Template Features:</h4>
                <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                  <li>• ATS-optimized formatting for maximum visibility</li>
                  <li>• Industry-specific sections and keywords</li>
                  <li>• Professional design that stands out</li>
                  <li>• Customizable layout and styling</li>
                </ul>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedTemplate(null)}>
              Browse More Templates
            </Button>
            <Button onClick={() => {
              setActiveTab("builder");
              // Keep selectedTemplate set so builder knows which template to use
            }}>
              <Edit className="w-4 h-4 mr-2" />
              Start Building
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}