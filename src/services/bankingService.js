import { supabase } from '../lib/supabase';

// Appointment Management Service (Level 1)
export const appointmentService = {
  // Get available appointment slots
  async getAvailableSlots(date = null) {
    try {
      let query = supabase?.from('appointment_slots')?.select('*')?.eq('is_available', true);
      
      if (date) {
        query = query?.eq('date', date);
      }
      
      const { data, error } = await query?.order('date', { ascending: true });
      
      if (error) {
        throw error;
      }
      
      return data || [];
    } catch (error) {
      console.error('Error fetching appointment slots:', error);
      throw error;
    }
  },

  // Book an appointment
  async bookAppointment(appointmentData) {
    try {
      const { data, error } = await supabase?.from('appointments')?.insert([{
          customer_id: appointmentData?.customer_id,
          appointment_slot_id: appointmentData?.appointment_slot_id,
          appointment_type: appointmentData?.appointment_type,
          description: appointmentData?.description || ''
        }])?.select()?.single();

      if (error) {
        throw error;
      }

      // Mark slot as unavailable
      await supabase?.from('appointment_slots')?.update({ is_available: false })?.eq('id', appointmentData?.appointment_slot_id);

      return data;
    } catch (error) {
      console.error('Error booking appointment:', error);
      throw error;
    }
  },

  // Get user appointments
  async getUserAppointments(userId) {
    try {
      const { data, error } = await supabase?.from('appointments')?.select(`
          *,
          appointment_slots (
            date,
            start_time,
            end_time
          )
        `)?.eq('customer_id', userId)?.order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

      return data || [];
    } catch (error) {
      console.error('Error fetching user appointments:', error);
      throw error;
    }
  },

  // Cancel appointment
  async cancelAppointment(appointmentId) {
    try {
      const { data, error } = await supabase?.from('appointments')?.update({ status: 'cancelled' })?.eq('id', appointmentId)?.select()?.single();

      if (error) {
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error cancelling appointment:', error);
      throw error;
    }
  }
};

// Complaint Management Service (Level 2)
export const complaintService = {
  // Get complaint categories
  async getCategories() {
    try {
      const { data, error } = await supabase?.from('complaint_categories')?.select('*')?.eq('is_active', true)?.order('name');

      if (error) {
        throw error;
      }

      return data || [];
    } catch (error) {
      console.error('Error fetching complaint categories:', error);
      throw error;
    }
  },

  // Submit a complaint
  async submitComplaint(complaintData) {
    try {
      const { data, error } = await supabase?.from('complaints')?.insert([{
          customer_id: complaintData?.customer_id,
          category_id: complaintData?.category_id,
          title: complaintData?.title,
          description: complaintData?.description,
          priority: complaintData?.priority || 'medium'
        }])?.select()?.single();

      if (error) {
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error submitting complaint:', error);
      throw error;
    }
  },

  // Get user complaints
  async getUserComplaints(userId) {
    try {
      const { data, error } = await supabase?.from('complaints')?.select(`
          *,
          complaint_categories (
            name,
            description
          )
        `)?.eq('customer_id', userId)?.order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

      return data || [];
    } catch (error) {
      console.error('Error fetching user complaints:', error);
      throw error;
    }
  },

  // Get complaint by tracking number
  async getComplaintByTracking(trackingNumber) {
    try {
      const { data, error } = await supabase?.from('complaints')?.select(`
          *,
          complaint_categories (
            name,
            description
          )
        `)?.eq('tracking_number', trackingNumber)?.single();

      if (error) {
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error fetching complaint by tracking:', error);
      throw error;
    }
  }
};

// Banking Assistance Service (Level 3)
export const assistanceService = {
  // Get assistance categories
  async getCategories() {
    try {
      const { data, error } = await supabase?.from('assistance_categories')?.select('*')?.eq('is_active', true)?.order('name');

      if (error) {
        throw error;
      }

      return data || [];
    } catch (error) {
      console.error('Error fetching assistance categories:', error);
      throw error;
    }
  },

  // Start assistance session
  async startSession(sessionData) {
    try {
      const { data, error } = await supabase?.from('assistance_sessions')?.insert([{
          customer_id: sessionData?.customer_id,
          category_id: sessionData?.category_id,
          session_title: sessionData?.session_title
        }])?.select()?.single();

      if (error) {
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error starting assistance session:', error);
      throw error;
    }
  },

  // Get user assistance sessions
  async getUserSessions(userId) {
    try {
      const { data, error } = await supabase?.from('assistance_sessions')?.select(`
          *,
          assistance_categories (
            name,
            description
          )
        `)?.eq('customer_id', userId)?.order('started_at', { ascending: false });

      if (error) {
        throw error;
      }

      return data || [];
    } catch (error) {
      console.error('Error fetching user sessions:', error);
      throw error;
    }
  },

  // End assistance session
  async endSession(sessionId) {
    try {
      const { data, error } = await supabase?.from('assistance_sessions')?.update({ 
          is_active: false,
          ended_at: new Date()?.toISOString()
        })?.eq('id', sessionId)?.select()?.single();

      if (error) {
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error ending assistance session:', error);
      throw error;
    }
  }
};

// Chat Message Service
export const chatService = {
  // Send message
  async sendMessage(messageData) {
    try {
      const { data, error } = await supabase?.from('chat_messages')?.insert([{
          customer_id: messageData?.customer_id,
          appointment_id: messageData?.appointment_id || null,
          complaint_id: messageData?.complaint_id || null,
          assistance_session_id: messageData?.assistance_session_id || null,
          service_level: messageData?.service_level,
          message_content: messageData?.message_content,
          sender_type: messageData?.sender_type,
          sender_id: messageData?.sender_id
        }])?.select()?.single();

      if (error) {
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  },

  // Get messages for a session
  async getMessages(filters) {
    try {
      let query = supabase?.from('chat_messages')?.select('*')?.order('created_at', { ascending: true });

      if (filters?.appointment_id) {
        query = query?.eq('appointment_id', filters?.appointment_id);
      }
      if (filters?.complaint_id) {
        query = query?.eq('complaint_id', filters?.complaint_id);
      }
      if (filters?.assistance_session_id) {
        query = query?.eq('assistance_session_id', filters?.assistance_session_id);
      }
      if (filters?.customer_id) {
        query = query?.eq('customer_id', filters?.customer_id);
      }
      if (filters?.service_level) {
        query = query?.eq('service_level', filters?.service_level);
      }

      const { data, error } = await query;

      if (error) {
        throw error;
      }

      return data || [];
    } catch (error) {
      console.error('Error fetching messages:', error);
      throw error;
    }
  },

  // Subscribe to real-time message updates
  subscribeToMessages(filters, callback) {
    const channel = supabase?.channel('chat_messages')?.on(
        'postgres_changes',
        { 
          event: '*', 
          schema: 'public', 
          table: 'chat_messages',
          filter: filters?.assistance_session_id ? `assistance_session_id=eq.${filters?.assistance_session_id}` : undefined
        },
        (payload) => {
          callback?.(payload);
        }
      )?.subscribe();

    return () => supabase?.removeChannel(channel);
  }
};

// AI Response Generation Service
export const aiService = {
  // Generate AI response based on service level and message context
  async generateResponse(userMessage, serviceLevel, context = {}) {
    try {
      const lowerMessage = userMessage?.toLowerCase() || '';

      if (serviceLevel === 'appointments') {
        return this.generateAppointmentResponse(lowerMessage, context);
      } else if (serviceLevel === 'complaints') {
        return this.generateComplaintResponse(lowerMessage, context);
      } else if (serviceLevel === 'assistance') {
        return this.generateAssistanceResponse(lowerMessage, context);
      }

      return this.generateGeneralResponse(lowerMessage);
    } catch (error) {
      console.error('Error generating AI response:', error);
      return 'I apologize, but I encountered an error. Please try again or contact customer support.';
    }
  },

  generateAppointmentResponse(message, context) {
    if (message?.includes('book') || message?.includes('schedule') || message?.includes('appointment')) {
      return `I can help you book an appointment. What type of service do you need?\n\nAvailable appointment types:\n• Account Opening\n• Loan Consultation\n• Investment Advisory\n• General Banking Services\n\nPlease let me know your preferred date and the type of service you need.`;
    }
    
    if (message?.includes('cancel') || message?.includes('reschedule')) {
      return `I can help you cancel or reschedule your appointment. Please provide your confirmation number or let me look up your existing appointments.\n\nWould you like to:\n• Cancel an existing appointment\n• Reschedule to a different time\n• View your upcoming appointments`;
    }

    if (message?.includes('available') || message?.includes('when')) {
      return `I can show you available appointment slots. We have appointments available:\n\n📅 **This Week**\n• Tomorrow: 10:00 AM - 5:00 PM\n• Thursday: 9:00 AM - 4:00 PM\n• Friday: 10:00 AM - 3:00 PM\n\n📅 **Next Week**\n• Multiple slots available Monday-Friday\n\nWhat day works best for you?`;
    }

    return `I am here to help you with appointment booking. I can assist you with:\n\n📅 **Appointment Services**\n• Book new appointments\n• Check available time slots\n• Cancel or reschedule existing appointments\n• Provide confirmation details\n\nWhat would you like to do today?`;
  },

  generateComplaintResponse(message, context) {
    if (message?.includes('complain') || message?.includes('problem') || message?.includes('issue')) {
      return `I am sorry to hear about your concern. I am here to help you file a complaint and ensure it gets proper attention.\n\n📋 **To proceed, I will need:**\n• Brief description of the issue\n• When did this occur?\n• Which service or department was involved?\n\nOnce submitted, you will receive a tracking number to follow up on your complaint. How would you like to describe your concern?`;
    }

    if (message?.includes('track') || message?.includes('status') || message?.includes('follow')) {
      return `I can help you track your complaint status. Please provide:\n\n🔍 **Your tracking number** (format: CMP-YYYY-XXX-XXXX)\n\nOr I can look up your recent complaints if you do not have the tracking number handy.\n\nWhich option would you prefer?`;
    }

    if (message?.includes('category') || message?.includes('type')) {
      return `Here are our complaint categories to help you classify your issue:\n\n📂 **Available Categories:**\n• Service Quality - Staff behavior, wait times, service delivery\n• Technical Issues - Online banking, mobile app, ATM problems\n• Account Issues - Billing, charges, account access\n• Product Issues - Card problems, loan issues\n\nWhich category best describes your concern?`;
    }

    return `I am here to help you with complaint management. I can assist you with:\n\n🎯 **Complaint Services**\n• File a new complaint\n• Track existing complaint status\n• Provide complaint categories\n• Escalate urgent issues\n\nYour feedback helps us improve our services. How can I help you today?`;
  },

  generateAssistanceResponse(message, context) {
    if (message?.includes('balance') || message?.includes('account')) {
      return `I can help you with account-related questions. For security purposes, I cannot display actual account information here, but I can guide you on:\n\n💰 **Account Services**\n• How to check your balance online\n• Understanding your statement\n• Account types and features\n• How to set up account alerts\n\nWhat specific account question do you have?`;
    }

    if (message?.includes('transfer') || message?.includes('send') || message?.includes('payment')) {
      return `I can guide you through money transfer options:\n\n💸 **Transfer Methods**\n• Online Banking - Instant transfers between your accounts\n• Mobile App - Quick transfers and bill payments\n• Wire Transfers - For large amounts or international transfers\n• Zelle/Quick Pay - Send money to friends and family\n\nWhich type of transfer are you interested in?`;
    }

    if (message?.includes('card') || message?.includes('debit') || message?.includes('credit')) {
      return `I can help you with card-related questions:\n\n💳 **Card Services**\n• Report lost or stolen cards\n• Card activation procedures\n• Understanding fees and limits\n• How to request a replacement card\n• Setting up card alerts\n\nWhat card assistance do you need?`;
    }

    if (message?.includes('loan') || message?.includes('mortgage') || message?.includes('credit')) {
      return `I can provide information about our loan products:\n\n🏠 **Loan Information**\n• Personal loans - Up to $50,000\n• Auto loans - Competitive rates\n• Home mortgages - First-time buyer programs\n• Credit lines - Flexible access to funds\n\nWould you like details about any specific loan type?`;
    }

    if (message?.includes('atm') || message?.includes('location') || message?.includes('branch')) {
      return `I can help you find banking locations:\n\n📍 **Location Services**\n• ATM locations near you\n• Branch locations and hours\n• Drive-through services\n• After-hours deposit options\n\nWould you like me to help you find the nearest location?`;
    }

    return `Welcome to banking assistance! I can help you with:\n\n🏦 **Banking Services**\n• Account information and balances\n• Transfer and payment guidance\n• Card services and support\n• Loan and credit information\n• ATM and branch locations\n• General banking questions\n\nWhat can I help you with today?`;
  },

  generateGeneralResponse(message) {
    return `Thank you for contacting our banking AI assistant. I can help you with:\n\n🏦 **Available Services**\n\n📅 **Level 1: Appointments**\n• Book, reschedule, or cancel appointments\n• Check available time slots\n• Get confirmation details\n\n📋 **Level 2: Complaints**\n• File complaints and feedback\n• Track complaint status\n• Get resolution updates\n\n🎯 **Level 3: Banking Assistance**\n• Account information\n• Transfer guidance\n• Card services\n• General banking support\n\nWhich service can I help you with today?`;
  }
};