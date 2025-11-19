import { User } from '../types';

const USER_STORAGE_KEY = 'snapbase_users_v1';
const SESSION_KEY = 'snapbase_session_v1';

export const authService = {
  /**
   * Register a new user
   */
  register: async (email: string, password: string, name: string): Promise<User> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));

    const usersRaw = localStorage.getItem(USER_STORAGE_KEY);
    const users: any[] = usersRaw ? JSON.parse(usersRaw) : [];

    if (users.find(u => u.email === email)) {
      throw new Error('User already exists');
    }

    const newUser: User = {
      id: crypto.randomUUID(),
      email,
      name,
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=0f172a&color=fff`
    };

    // Store user with password (In a real app, never store plain text passwords!)
    users.push({ ...newUser, password }); 
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(users));
    
    // Auto login
    localStorage.setItem(SESSION_KEY, JSON.stringify(newUser));
    
    return newUser;
  },

  /**
   * Login existing user
   */
  login: async (email: string, password: string): Promise<User> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));

    // --- DEBUG: DEMO USER BYPASS ---
    if (email === 'demo@snapbase.com' && password === '123456') {
       const demoUser: User = {
         id: 'demo-user-123',
         email: 'demo@snapbase.com',
         name: 'Demo User',
         avatar: 'https://ui-avatars.com/api/?name=Demo+User&background=0f172a&color=fff'
       };
       // Save session
       localStorage.setItem(SESSION_KEY, JSON.stringify(demoUser));
       return demoUser;
    }
    // -------------------------------

    const usersRaw = localStorage.getItem(USER_STORAGE_KEY);
    const users: any[] = usersRaw ? JSON.parse(usersRaw) : [];

    const user = users.find(u => u.email === email && u.password === password);

    if (!user) {
      throw new Error('Invalid email or password');
    }

    const { password: _, ...userWithoutPass } = user;
    localStorage.setItem(SESSION_KEY, JSON.stringify(userWithoutPass));
    
    return userWithoutPass;
  },

  /**
   * Get current session
   */
  getCurrentUser: (): User | null => {
    const session = localStorage.getItem(SESSION_KEY);
    return session ? JSON.parse(session) : null;
  },

  /**
   * Logout
   */
  logout: () => {
    localStorage.removeItem(SESSION_KEY);
  }
};