const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

// Current user - in a real app, this would come from authentication
import { User, Balance } from '../types'; // Import User and Balance types

class ApiService {
  // Method to get the current user ID from localStorage
  getCurrentUserId(): number | null {
    const storedUserId = localStorage.getItem('currentUserId');
    return storedUserId ? parseInt(storedUserId) : null;
  }
  private async fetchApi(endpoint: string, options: RequestInit = {}) {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
      }
      
      // Handle empty responses
      const text = await response.text();
      return text ? JSON.parse(text) : null;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  // User APIs
  async getUser(userId: number) {
    return this.fetchApi(`/users/${userId}`);
  }

  async createUser(data: { name: string; email: string }) {
    return this.fetchApi('/users', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async searchUsers(query: string = ''): Promise<User[]> {
    try {
      const endpoint = query ? `/users?search=${encodeURIComponent(query)}` : '/users';
      const users = await this.fetchApi(endpoint);
      return users || [];
    } catch (error) {
      console.error('Failed to search users from API:', error);
      // Fallback to mock data if API call fails, or return empty array
      console.warn('Falling back to mock user data due to API error.');
      const allUsers: User[] = [
        { id: 1, name: 'Alice', email: 'alice@example.com' },
        { id: 2, name: 'Bob', email: 'bob@example.com' },
        { id: 3, name: 'Charlie', email: 'charlie@example.com' },
        { id: 4, name: 'David', email: 'david@example.com' },
        { id: 5, name: 'Eve', email: 'eve@example.com' },
      ];
      if (!query.trim()) {
        return allUsers;
      }
      return allUsers.filter(user =>
        user.name.toLowerCase().includes(query.toLowerCase()) ||
        user.email.toLowerCase().includes(query.toLowerCase())
      );
    }
  }

  // Group APIs
  async getGroups() {
    // Note: Backend needs to be enhanced to filter groups by user
    // For now, we'll get all groups and filter on frontend
    return this.fetchApi('/groups');
  }

  async getGroup(groupId: number) {
    return this.fetchApi(`/groups/${groupId}`);
  }

  async createGroup(data: { name: string; currency: string; creatorId?: number }) {
    return this.fetchApi('/groups', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async addMemberToGroup(groupId: number, userId: number) {
    return this.fetchApi(`/groups/${groupId}/members/${userId}`, {
      method: 'POST',
    });
  }

  // Expense APIs
  async getExpense(expenseId: number) {
    return this.fetchApi(`/expenses/${expenseId}`);
  }

  async getGroupExpenses(groupId: number) {
    return this.fetchApi(`/expenses/group/${groupId}`);
  }

  async createExpense(data: {
    description: string;
    amount: number;
    currency: string;
    paidBy: number;
    groupId: number;
    splitType: 'EQUAL' | 'EXACT' | 'PERCENTAGE';
    splitDetails?: { [userId: number]: number };
  }) {
    const queryParams = new URLSearchParams();
    queryParams.append('groupId', data.groupId.toString());
    queryParams.append('paidByUserId', data.paidBy.toString()); // Map paidBy to paidByUserId
    queryParams.append('amount', data.amount.toString());
    queryParams.append('description', data.description);
    queryParams.append('currency', data.currency);
    queryParams.append('splitType', data.splitType);

    let options: RequestInit = {
      method: 'POST',
    };

    // If splitType is not EQUAL, send splitDetails in the request body
    if (data.splitType !== 'EQUAL' && data.splitDetails) {
      options.body = JSON.stringify(data.splitDetails);
      // Ensure Content-Type is set for body
      options.headers = {
        'Content-Type': 'application/json',
      };
    }

    return this.fetchApi(`/expenses?${queryParams.toString()}`, options);
  }

  async deleteExpense(expenseId: number) {
    return this.fetchApi(`/expenses/${expenseId}`, {
      method: 'DELETE',
    });
  }

  // Balance APIs
  async getGroupBalances(groupId: number) {
    const rawBalances = await this.fetchApi(`/balances/group/${groupId}`);
    console.log('apiService: Raw Group Balances from API:', rawBalances); // New debug log
    
    let balancesArray: Balance[] = [];

    console.log('apiService: Type of rawBalances:', typeof rawBalances); // Debug log

    // Attempt to parse the custom string format like "(2) [-1: 50, -2: 50]"
    if (typeof rawBalances === 'string') {
      const regex = /\[(-?\d+):\s*(\d+(\.\d+)?)]/g;
      let match;
      while ((match = regex.exec(rawBalances)) !== null) {
        console.log('apiService: Regex match found:', match); // Debug log
        balancesArray.push({
          userId: parseInt(match[1]),
          userName: `User ${match[1]}`, // Placeholder, will be replaced by actual user names later
          netBalance: parseFloat(match[2]),
        });
      }
    } else if (rawBalances && typeof rawBalances === 'object') {
      // If it's a plain object (like a Map representation)
      if (!Array.isArray(rawBalances)) {
        balancesArray = Object.entries(rawBalances).map(([userId, netBalance]) => ({
          userId: parseInt(userId),
          userName: `User ${userId}`,
          netBalance: parseFloat(netBalance as string),
        }));
      } else {
        // If it's already an array, assume it's in the correct format or needs minimal processing
        balancesArray = rawBalances.map((b: any) => ({
          userId: parseInt(b.userId || b.id), // Handle potential different key names
          userName: b.userName || `User ${b.userId || b.id}`,
          netBalance: parseFloat(b.netBalance || b.balance),
        }));
      }
    }
    
    console.log('apiService: Transformed Group Balances:', balancesArray); // Debug log
    return balancesArray;
  }

  async getSimplifiedDebts(groupId: number) {
    return this.fetchApi(`/balances/group/${groupId}/simplified`);
  }

  async getUserDetailedBalance(groupId: number, userId: number) {
    return this.fetchApi(`/balances/group/${groupId}/user/${userId}/detailed`);
  }

  async getUserBalancesWithOthers(groupId: number, userId: number) {
    const rawData = await this.fetchApi(`/balances/group/${groupId}/user/${userId}/balances-with-others`);
    // Transform the object response into an array of UserBalanceWithOthers
    if (rawData && typeof rawData === 'object' && !Array.isArray(rawData)) {
      return Object.entries(rawData).map(([otherUserId, balance]) => ({
        otherUserId: parseInt(otherUserId),
        otherUserName: `User ${otherUserId}`, // Placeholder, will be replaced by actual user names later if needed
        balance: parseFloat(balance as string),
        currency: 'USD', // Assuming a default currency or fetching it from group
      }));
    }
    return Array.isArray(rawData) ? rawData : [];
  }

  // Transaction APIs
  async settleDebt(data: {
    payerId: number;
    receiverId: number;
    amount: number;
    currency: string;
    description: string;
    groupId: number; // Although not in backend spec, keeping for consistency if needed elsewhere
  }) {
    const queryParams = new URLSearchParams();
    queryParams.append('payerId', data.payerId.toString());
    queryParams.append('receiverId', data.receiverId.toString());
    queryParams.append('amount', data.amount.toString());
    queryParams.append('currency', data.currency);
    queryParams.append('description', data.description);
    queryParams.append('groupId', data.groupId.toString()); // Add groupId to query parameters as per Postman screenshot

    return this.fetchApi(`/transactions/settle?${queryParams.toString()}`, {
      method: 'POST',
      // No body is sent for POST requests with query parameters
    });
  }

  // Helper method to get user names for balance display
  async getUserNames(userIds: number[]) {
    const users = await Promise.all(
      userIds.map(id => this.getUser(id).catch(() => ({ id, name: `User ${id}`, email: '' })))
    );
    return users.reduce((acc, user) => {
      acc[user.id] = user.name;
      return acc;
    }, {} as { [key: number]: string });
  }
}

export const apiService = new ApiService();
