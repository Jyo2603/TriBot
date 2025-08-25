import { google } from 'googleapis';
import { OAuth2Client } from 'google-auth-library';

// Google OAuth configuration
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const REDIRECT_URI = process.env.GOOGLE_REDIRECT_URI || 'http://localhost:5000/api/auth/google/callback';

// Scopes for Calendar and Gmail access
const SCOPES = [
  'https://www.googleapis.com/auth/calendar',
  'https://www.googleapis.com/auth/gmail.readonly',
  'https://www.googleapis.com/auth/gmail.modify',
  'https://www.googleapis.com/auth/gmail.compose',
];

export class GoogleService {
  private oauth2Client: OAuth2Client;

  constructor() {
    this.oauth2Client = new google.auth.OAuth2(
      GOOGLE_CLIENT_ID,
      GOOGLE_CLIENT_SECRET,
      REDIRECT_URI
    );
  }

  // Generate OAuth URL for user authorization
  getAuthUrl(): string {
    const authUrl = this.oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: SCOPES,
      prompt: 'consent'
    });
    
    console.log('=== GOOGLE OAUTH DEBUG ===');
    console.log('Client ID:', GOOGLE_CLIENT_ID);
    console.log('Redirect URI:', REDIRECT_URI);
    console.log('Generated Auth URL:', authUrl);
    console.log('=========================');
    
    return authUrl;
  }

  // Exchange authorization code for tokens
  async getTokensFromCode(code: string) {
    const { tokens } = await this.oauth2Client.getToken(code);
    return tokens;
  }

  // Set tokens for authenticated requests
  setTokens(tokens: any) {
    this.oauth2Client.setCredentials(tokens);
  }

  // Create a calendar event
  async createCalendarEvent(taskData: {
    title: string;
    description?: string;
    startTime: string;
    endTime: string;
    timeZone?: string;
  }) {
    const calendar = google.calendar({ version: 'v3', auth: this.oauth2Client });
    
    const event = {
      summary: taskData.title,
      description: taskData.description,
      start: {
        dateTime: taskData.startTime,
        timeZone: taskData.timeZone || 'Asia/Kolkata',
      },
      end: {
        dateTime: taskData.endTime,
        timeZone: taskData.timeZone || 'Asia/Kolkata',
      },
      reminders: {
        useDefault: false,
        overrides: [
          { method: 'email', minutes: 24 * 60 }, // 1 day before
          { method: 'popup', minutes: 30 }, // 30 minutes before
        ],
      },
    };

    const response = await calendar.events.insert({
      calendarId: 'primary',
      requestBody: event,
    });

    return response.data;
  }

  // Update a calendar event
  async updateCalendarEvent(eventId: string, taskData: {
    title: string;
    description?: string;
    startTime: string;
    endTime: string;
    timeZone?: string;
  }) {
    const calendar = google.calendar({ version: 'v3', auth: this.oauth2Client });
    
    const event = {
      summary: taskData.title,
      description: taskData.description,
      start: {
        dateTime: taskData.startTime,
        timeZone: taskData.timeZone || 'Asia/Kolkata',
      },
      end: {
        dateTime: taskData.endTime,
        timeZone: taskData.timeZone || 'Asia/Kolkata',
      },
    };

    const response = await calendar.events.update({
      calendarId: 'primary',
      eventId: eventId,
      requestBody: event,
    });

    return response.data;
  }

  // Delete a calendar event
  async deleteCalendarEvent(eventId: string) {
    const calendar = google.calendar({ version: 'v3', auth: this.oauth2Client });
    
    await calendar.events.delete({
      calendarId: 'primary',
      eventId: eventId,
    });
  }

  // Get Gmail messages (for email management)
  async getGmailMessages(query: string = '', maxResults: number = 10) {
    const gmail = google.gmail({ version: 'v1', auth: this.oauth2Client });
    
    const response = await gmail.users.messages.list({
      userId: 'me',
      q: query,
      maxResults: maxResults,
    });

    if (!response.data.messages) {
      return [];
    }

    // Get detailed message information
    const messages = await Promise.all(
      response.data.messages.map(async (message) => {
        const messageDetails = await gmail.users.messages.get({
          userId: 'me',
          id: message.id!,
          format: 'metadata',
          metadataHeaders: ['From', 'To', 'Subject', 'Date'],
        });
        return messageDetails.data;
      })
    );

    return messages;
  }

  // Get urgent emails (unread with high priority indicators)
  async getUrgentEmails() {
    return this.getGmailMessages('is:unread (important OR urgent OR ASAP OR "high priority")', 5);
  }

  // Generate email summary
  async generateEmailSummary() {
    const todayMessages = await this.getGmailMessages(`after:${new Date().toISOString().split('T')[0]}`, 20);
    
    return {
      total: todayMessages.length,
      unread: todayMessages.filter(msg => 
        msg.labelIds?.includes('UNREAD')
      ).length,
      urgent: await this.getUrgentEmails(),
      summary: `You have ${todayMessages.length} emails today. ${todayMessages.filter(msg => msg.labelIds?.includes('UNREAD')).length} are unread.`
    };
  }

  // Archive promotional emails
  async archivePromotionalEmails() {
    const gmail = google.gmail({ version: 'v1', auth: this.oauth2Client });
    
    const promotionalMessages = await this.getGmailMessages('category:promotions is:unread', 50);
    
    const archivedCount = promotionalMessages.length;
    
    // Archive by removing INBOX label
    for (const message of promotionalMessages) {
      await gmail.users.messages.modify({
        userId: 'me',
        id: message.id!,
        requestBody: {
          removeLabelIds: ['INBOX'],
        },
      });
    }

    return { archivedCount };
  }
}

export const googleService = new GoogleService();