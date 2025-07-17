export interface Message {
  id: string;
  text: string;
  type: 'user' | 'result' | 'success' | 'error';
  timestamp: Date;
}

export interface StoredData {
  id: string;
  text: string;
  timestamp: Date;
}