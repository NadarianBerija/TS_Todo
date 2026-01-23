import { describe, it, expect, beforeEach, vi } from 'vitest';
import { loadTasks, saveTasks, generateId } from '../src/storage';
import type { Task } from '../src/types';

const STORAGE_KEY = 'kanban_tasks_v1';

// Mock localStorage to prevent actual browser storage from being affected during tests.
const localStorageMock = (() => {
  let store: Record<string, string> = {}; // Private store for localStorage data
  return {
    // Mimics localStorage.getItem, returning stored value or null if not found.
    getItem: (key: string) => store[key] || null,
    // Mimics localStorage.setItem, converting value to string before storing.
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    // Mimics localStorage.clear, resetting the entire store.
    clear: () => {
      store = {};
    },
    // Mimics localStorage.removeItem, deleting a specific item from the store.
    removeItem: (key: string) => {
      delete store[key];
    }
  };
})();

// Replace the global window.localStorage with our mock.
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock
});

// Group of tests for the 'storage.ts' module.
describe('storage.ts', () => {

  // Before each test, clear the mock localStorage to ensure test isolation.
  beforeEach(() => {
    window.localStorage.clear();
  });

  // Test suite for saveTasks and loadTasks functions.
  describe('saveTasks and loadTasks', () => {
    // Test case: should successfully save tasks and load them back.
    it('should save tasks to localStorage and load them back', () => {
      const tasks: Task[] = [
        { id: '1', title: 'Task 1', status: 'todo', priority: 'normal', createdAt: new Date().toISOString() },
        { id: '2', title: 'Task 2', status: 'done', priority: 'urgent', createdAt: new Date().toISOString(), completedAt: new Date().toISOString() }
      ];

      saveTasks(tasks); // Save the tasks
      const loadedTasks = loadTasks(); // Load them back
      
      // Expect the loaded tasks to be deeply equal to the original tasks.
      expect(loadedTasks).toEqual(tasks);
    });

    // Test case: should return an empty array if localStorage has no data for the key.
    it('should return an empty array if localStorage is empty', () => {
      const loadedTasks = loadTasks(); // Load tasks when localStorage is empty
      expect(loadedTasks).toEqual([]); // Expect an empty array.
    });

    // Test case: should return an empty array if the stored JSON data is corrupted.
    it('should return an empty array for corrupted JSON', () => {
        window.localStorage.setItem(STORAGE_KEY, 'corrupted data'); // Store invalid JSON
        const loadedTasks = loadTasks(); // Attempt to load
        expect(loadedTasks).toEqual([]); // Expect an empty array due to parsing error.
    });

    // Test case: should filter out task objects that do not conform to the Task structure.
    it('should filter out invalid task objects', () => {
        const invalidTasks = [
            { id: '1', title: 'Valid Task', status: 'todo', priority: 'normal', createdAt: 'date' }, // This is a valid task based on loadTasks validation
            { id: '2', title: 'Invalid status', status: 'invalid', priority: 'normal', createdAt: 'date' }, // Invalid status
            null, // Not an object
            { id: '3', title: 'Missing priority', status: 'todo', createdAt: 'date' } // Missing priority field
        ];
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(invalidTasks)); // Save mixed tasks
        const loadedTasks = loadTasks(); // Load and filter
        // Expect only the valid task to be loaded.
        expect(loadedTasks.length).toBe(1);
        expect(loadedTasks[0].id).toBe('1');
    });
  });

  // Test suite for the generateId function.
  describe('generateId', () => {
    // Test case: should generate a unique string ID.
    it('should generate a unique string id', () => {
      const id1 = generateId(); // Generate first ID
      const id2 = generateId(); // Generate second ID
      expect(typeof id1).toBe('string'); // Check if it's a string
      expect(id1).not.toEqual(id2); // Check if they are unique
    });

    // Test case: should generate an ID that starts with a time-based prefix.
    it('should generate an id with a time-based prefix', () => {
        // Mock Date.now to control the time component of the ID.
        const dateNowSpy = vi.spyOn(Date, 'now').mockReturnValue(123456789);
        const id = generateId(); // Generate ID
        // Expect the ID to start with the mocked time converted to base 36.
        expect(id.startsWith(123456789..toString(36))).toBe(true);
        dateNowSpy.mockRestore(); // Restore original Date.now
    });
  });
});