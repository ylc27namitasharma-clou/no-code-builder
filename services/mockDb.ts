import { User, Client, Project, ProjectStatus, PaymentStatus, ClientStatus, ClientPaymentStatus } from '../types';

// Helper to simulate delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Keys for local storage
const USERS_KEY = 'freelance_users';
const CLIENTS_KEY = 'freelance_clients';
const PROJECTS_KEY = 'freelance_projects';
const SESSION_KEY = 'freelance_session';

class MockDB {
  // --- Auth ---
  async signUp(user: Omit<User, 'id' | 'created_at' | 'first_login'>): Promise<{ user: User | null; error: string | null }> {
    await delay(800);
    const users: User[] = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    
    if (users.find(u => u.email === user.email)) {
      return { user: null, error: 'User already exists' };
    }

    const newUser: User = {
      id: crypto.randomUUID(),
      ...user,
      first_login: true,
      created_at: new Date().toISOString()
    };

    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    this.createSession(newUser);
    
    // No seed data - start from scratch as requested
    
    return { user: newUser, error: null };
  }

  async signIn(email: string, password: string): Promise<{ user: User | null; error: string | null }> {
    await delay(500);
    const users: User[] = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const user = users.find(u => u.email === email && u.password === password);

    if (!user) {
      return { user: null, error: 'Invalid credentials' };
    }

    this.createSession(user);
    return { user, error: null };
  }

  async signOut() {
    localStorage.removeItem(SESSION_KEY);
  }

  async getSession(): Promise<User | null> {
    const session = localStorage.getItem(SESSION_KEY);
    return session ? JSON.parse(session) : null;
  }

  private createSession(user: User) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...safeUser } = user;
    localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
  }

  async updateUserFirstLogin(userId: string): Promise<void> {
    const users: User[] = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const userIndex = users.findIndex(u => u.id === userId);
    
    if (userIndex >= 0) {
      users[userIndex].first_login = false;
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
      
      const session = await this.getSession();
      if (session && session.id === userId) {
        session.first_login = false;
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      }
    }
  }

  async updateUser(updatedUser: Partial<User> & { id: string }): Promise<User> {
    await delay(500);
    const users: User[] = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const index = users.findIndex(u => u.id === updatedUser.id);
    
    if (index === -1) throw new Error('User not found');

    const currentUser = users[index];
    const newUser = { ...currentUser, ...updatedUser };
    
    users[index] = newUser;
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    this.createSession(newUser);

    return newUser;
  }

  // --- Clients ---
  async getClients(userId: string): Promise<Client[]> {
    await delay(300);
    const clients: Client[] = JSON.parse(localStorage.getItem(CLIENTS_KEY) || '[]');
    return clients.filter(c => c.user_id === userId);
  }

  async createClient(client: Omit<Client, 'id' | 'created_at'>): Promise<Client> {
    await delay(300);
    const clients: Client[] = JSON.parse(localStorage.getItem(CLIENTS_KEY) || '[]');
    const newClient: Client = {
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
      ...client
    };
    clients.push(newClient);
    localStorage.setItem(CLIENTS_KEY, JSON.stringify(clients));
    return newClient;
  }

  async updateClient(client: Client): Promise<Client> {
    await delay(300);
    const clients: Client[] = JSON.parse(localStorage.getItem(CLIENTS_KEY) || '[]');
    const index = clients.findIndex(c => c.id === client.id);
    if (index >= 0) {
      clients[index] = client;
      localStorage.setItem(CLIENTS_KEY, JSON.stringify(clients));
    }
    return client;
  }

  async deleteClient(id: string): Promise<void> {
    await delay(300);
    let clients: Client[] = JSON.parse(localStorage.getItem(CLIENTS_KEY) || '[]');
    clients = clients.filter(c => c.id !== id);
    localStorage.setItem(CLIENTS_KEY, JSON.stringify(clients));
  }

  // --- Projects ---
  async getProjects(userId: string): Promise<Project[]> {
    await delay(300);
    const projects: Project[] = JSON.parse(localStorage.getItem(PROJECTS_KEY) || '[]');
    return projects.filter(p => p.user_id === userId);
  }

  async createProject(project: Omit<Project, 'id' | 'created_at' | 'updated_at'>): Promise<Project> {
    await delay(300);
    const projects: Project[] = JSON.parse(localStorage.getItem(PROJECTS_KEY) || '[]');
    const newProject: Project = {
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      ...project
    };
    projects.push(newProject);
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
    return newProject;
  }

  async updateProject(project: Project): Promise<Project> {
    await delay(300);
    const projects: Project[] = JSON.parse(localStorage.getItem(PROJECTS_KEY) || '[]');
    const index = projects.findIndex(p => p.id === project.id);
    if (index >= 0) {
      const updated = { ...project, updated_at: new Date().toISOString() };
      projects[index] = updated;
      localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
      return updated;
    }
    return project;
  }

  async deleteProject(id: string): Promise<void> {
    await delay(300);
    let projects: Project[] = JSON.parse(localStorage.getItem(PROJECTS_KEY) || '[]');
    projects = projects.filter(p => p.id !== id);
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
  }
}

export const db = new MockDB();