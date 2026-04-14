import api from './axios';
import { mockUsers, mockProjects, mockTasks, mockAuthUser, mockToken } from '@/data/mockData';
import type {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  Project,
  CreateProjectRequest,
  Task,
  CreateTaskRequest,
  UpdateTaskRequest,
  User,
  UpdateProjectRequest,
} from '@/types';
import { v4 as uuidv4 } from 'uuid';

// ─── Configuration ───────────────────────────────────────────────────────────
// Set to true to use mock data (no backend needed), false to call real API
const USE_MOCK = true;

/** Simulate network delay for realistic UX during development */
const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));

// Keep mutable copies for mock CRUD operations
let _projects = [...mockProjects];
let _tasks = [...mockTasks];

// ─── Auth API ────────────────────────────────────────────────────────────────

export const authApi = {
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    if (USE_MOCK) {
      await delay(600);
      if (data.email === 'test@example.com' && data.password === 'password123') {
        const testUser = mockUsers.find(u => u.email === 'test@example.com') || mockAuthUser;
        return { token: mockToken, user: testUser };
      }
      if (data.email === 'aditya@taskflow.dev' && data.password === 'password') {
        return { token: mockToken, user: mockAuthUser };
      }
      // If none of the specific mocks match, allow any login for ease of manual testing
      return { token: mockToken, user: mockAuthUser };
    }
    const res = await api.post<AuthResponse>('/auth/login', data);
    return res.data;
  },

  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    if (USE_MOCK) {
      await delay(600);
      const newUser: User = { id: uuidv4(), name: data.name, email: data.email };
      return { token: mockToken, user: newUser };
    }
    const res = await api.post<AuthResponse>('/auth/register', data);
    return res.data;
  },

  getMe: async (): Promise<User> => {
    if (USE_MOCK) {
      await delay(200);
      return mockAuthUser;
    }
    const res = await api.get<User>('/auth/me');
    return res.data;
  },
};

// ─── Projects API ────────────────────────────────────────────────────────────

export const projectsApi = {
  getAll: async (): Promise<Project[]> => {
    if (USE_MOCK) {
      await delay(500);
      return _projects.map((p) => ({
        ...p,
        task_count: _tasks.filter((t) => t.project_id === p.id).length,
      }));
    }
    const res = await api.get<Project[]>('/projects');
    return res.data;
  },

  getById: async (id: string): Promise<Project> => {
    if (USE_MOCK) {
      await delay(300);
      const project = _projects.find((p) => p.id === id);
      if (!project) throw new Error('Project not found');
      return project;
    }
    const res = await api.get<Project>(`/projects/${id}`);
    return res.data;
  },

  create: async (data: CreateProjectRequest): Promise<Project> => {
    if (USE_MOCK) {
      await delay(400);
      const newProject: Project = {
        id: uuidv4(),
        ...data,
        owner_id: mockAuthUser.id,
        created_at: new Date().toISOString(),
        task_count: 0,
      };
      _projects = [..._projects, newProject];
      return newProject;
    }
    const res = await api.post<Project>('/projects', data);
    return res.data;
  },

  update: async (id: string, data: UpdateProjectRequest): Promise<Project> => {
    if (USE_MOCK) {
      await delay(300);
      const idx = _projects.findIndex((p) => p.id === id);
      if (idx === -1) throw new Error('Project not found');
      _projects[idx] = { ..._projects[idx], ...data };
      return _projects[idx];
    }
    const res = await api.put<Project>(`/projects/${id}`, data);
    return res.data;
  },

  delete: async (id: string): Promise<void> => {
    if (USE_MOCK) {
      await delay(300);
      _projects = _projects.filter((p) => p.id !== id);
      _tasks = _tasks.filter((t) => t.project_id !== id);
      return;
    }
    await api.delete(`/projects/${id}`);
  },
};

// ─── Tasks API ───────────────────────────────────────────────────────────────

export const tasksApi = {
  getByProject: async (projectId: string): Promise<Task[]> => {
    if (USE_MOCK) {
      await delay(400);
      return _tasks.filter((t) => t.project_id === projectId);
    }
    const res = await api.get<Task[]>(`/projects/${projectId}/tasks`);
    return res.data;
  },

  create: async (projectId: string, data: CreateTaskRequest): Promise<Task> => {
    if (USE_MOCK) {
      await delay(400);
      const assignee = data.assignee_id
        ? mockUsers.find((u) => u.id === data.assignee_id) ?? null
        : null;
      const projectTasks = _tasks.filter((t) => t.project_id === projectId);
      const maxPosition = projectTasks.length > 0 
        ? Math.max(...projectTasks.map(t => t.position)) 
        : 0;
      const newTask: Task = {
        id: uuidv4(),
        ...data,
        project_id: projectId,
        created_at: new Date().toISOString(),
        position: data.position ?? maxPosition + 1000,
        assignee,
      };
      _tasks = [..._tasks, newTask];
      return newTask;
    }
    const res = await api.post<Task>(`/projects/${projectId}/tasks`, data);
    return res.data;
  },

  update: async (taskId: string, data: UpdateTaskRequest): Promise<Task> => {
    if (USE_MOCK) {
      await delay(300);
      const idx = _tasks.findIndex((t) => t.id === taskId);
      if (idx === -1) throw new Error('Task not found');
      const assignee = data.assignee_id !== undefined
        ? data.assignee_id
          ? mockUsers.find((u) => u.id === data.assignee_id) ?? null
          : null
        : _tasks[idx].assignee;
      _tasks[idx] = { ..._tasks[idx], ...data, assignee };
      return _tasks[idx];
    }
    const res = await api.put<Task>(`/tasks/${taskId}`, data);
    return res.data;
  },

  delete: async (taskId: string): Promise<void> => {
    if (USE_MOCK) {
      await delay(300);
      _tasks = _tasks.filter((t) => t.id !== taskId);
      return;
    }
    await api.delete(`/tasks/${taskId}`);
  },
};

// ─── Users API ───────────────────────────────────────────────────────────────

export const usersApi = {
  getAll: async (): Promise<User[]> => {
    if (USE_MOCK) {
      await delay(200);
      return mockUsers;
    }
    const res = await api.get<User[]>('/users');
    return res.data;
  },
};
