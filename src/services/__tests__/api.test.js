import { apiService } from '../api';

// Mock fetch globally
global.fetch = jest.fn();

describe('API Service', () => {
  beforeEach(() => {
    fetch.mockClear();
  });

  describe('getUsers', () => {
    test('should fetch users successfully', async () => {
      const mockUsers = [
        { id: 1, name: 'John Doe' },
        { id: 2, name: 'Jane Smith' }
      ];

      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockUsers
      });

      const result = await apiService.getUsers();

      expect(fetch).toHaveBeenCalledWith('https://jsonplaceholder.typicode.com/users');
      expect(result).toEqual(mockUsers);
    });

    test('should handle fetch error', async () => {
      fetch.mockResolvedValueOnce({
        ok: false,
        status: 500
      });

      await expect(apiService.getUsers()).rejects.toThrow('HTTP error! status: 500');
    });

    test('should handle network error', async () => {
      fetch.mockRejectedValueOnce(new Error('Network error'));

      await expect(apiService.getUsers()).rejects.toThrow('Network error');
    });
  });

  describe('getPosts', () => {
    test('should fetch posts successfully', async () => {
      const mockPosts = [
        { id: 1, title: 'Post 1', body: 'Content 1' },
        { id: 2, title: 'Post 2', body: 'Content 2' }
      ];

      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockPosts
      });

      const result = await apiService.getPosts();

      expect(fetch).toHaveBeenCalledWith('https://jsonplaceholder.typicode.com/posts');
      expect(result).toEqual(mockPosts);
    });

    test('should handle fetch error', async () => {
      fetch.mockResolvedValueOnce({
        ok: false,
        status: 404
      });

      await expect(apiService.getPosts()).rejects.toThrow('HTTP error! status: 404');
    });
  });

  describe('getUserById', () => {
    test('should fetch user by ID successfully', async () => {
      const mockUser = { id: 1, name: 'John Doe', email: 'john@example.com' };

      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockUser
      });

      const result = await apiService.getUserById(1);

      expect(fetch).toHaveBeenCalledWith('https://jsonplaceholder.typicode.com/users/1');
      expect(result).toEqual(mockUser);
    });

    test('should handle fetch error for user', async () => {
      fetch.mockResolvedValueOnce({
        ok: false,
        status: 404
      });

      await expect(apiService.getUserById(999)).rejects.toThrow('HTTP error! status: 404');
    });
  });

  describe('getPostById', () => {
    test('should fetch post by ID successfully', async () => {
      const mockPost = { id: 1, title: 'Post Title', body: 'Post content' };

      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockPost
      });

      const result = await apiService.getPostById(1);

      expect(fetch).toHaveBeenCalledWith('https://jsonplaceholder.typicode.com/posts/1');
      expect(result).toEqual(mockPost);
    });

    test('should handle fetch error for post', async () => {
      fetch.mockResolvedValueOnce({
        ok: false,
        status: 500
      });

      await expect(apiService.getPostById(999)).rejects.toThrow('HTTP error! status: 500');
    });
  });

  describe('getUserPosts', () => {
    test('should fetch user posts successfully', async () => {
      const mockPosts = [
        { id: 1, userId: 1, title: 'User Post 1' },
        { id: 2, userId: 1, title: 'User Post 2' }
      ];

      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockPosts
      });

      const result = await apiService.getUserPosts(1);

      expect(fetch).toHaveBeenCalledWith('https://jsonplaceholder.typicode.com/posts?userId=1');
      expect(result).toEqual(mockPosts);
    });

    test('should handle fetch error for user posts', async () => {
      fetch.mockResolvedValueOnce({
        ok: false,
        status: 400
      });

      await expect(apiService.getUserPosts(1)).rejects.toThrow('HTTP error! status: 400');
    });
  });

  describe('error handling', () => {
    test('should log errors to console', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      
      fetch.mockRejectedValueOnce(new Error('Test error'));

      try {
        await apiService.getUsers();
      } catch (error) {
        // Expected to throw
      }

      expect(consoleSpy).toHaveBeenCalledWith('Error fetching users:', expect.any(Error));
      consoleSpy.mockRestore();
    });

    test('should handle different HTTP status codes', async () => {
      const statusCodes = [400, 401, 403, 404, 500, 502, 503];
      
      for (const status of statusCodes) {
        fetch.mockResolvedValueOnce({
          ok: false,
          status
        });

        await expect(apiService.getUsers()).rejects.toThrow(`HTTP error! status: ${status}`);
      }
    });
  });
});
