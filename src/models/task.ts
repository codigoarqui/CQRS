export interface Task {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  userId: string;
  category: string;
  tags: string[];
  assignedTo?: string;
  relatedTasks: string[];
  createdAt: number;
  updatedAt: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  department: string;
}

export interface CreateTaskDTO {
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  userId: string;
  category?: string;
  tags?: string[];
  assignedTo?: string;
  relatedTasks?: string[];
}

export interface UpdateTaskDTO {
  id: string;
  title?: string;
  description?: string;
  completed?: boolean;
  priority?: 'low' | 'medium' | 'high';
}