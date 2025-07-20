// services/ApiService.ts
const API_BASE_URL = 'http://localhost:8000'; // Change this to your backend URL

export interface StoreRequest {
  text: string;
}

export interface GetRequest {
  query: string;
}

export interface StoreResponse {
  success: boolean;
  message: string;
}

export interface GetResponse {
  query: string;
  message?: string;
  results?: string[]; // Add this to handle multiple results
  success?: boolean;
}

class ApiService {
  private async makeRequest<T>(endpoint: string, options: RequestInit): Promise<T> {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error(`API request failed:`, error);
      throw error;
    }
  }

  async storeData(text: string): Promise<StoreResponse> {
    const request: StoreRequest = { text };
    
    return this.makeRequest<StoreResponse>('/store', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async getData(query: string): Promise<GetResponse> {
    const request: GetRequest = { query };
    
    return this.makeRequest<GetResponse>('/get', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async checkHealth(): Promise<{ message: string }> {
    return this.makeRequest<{ message: string }>('/', {
      method: 'GET',
    });
  }
}

export const apiService = new ApiService();