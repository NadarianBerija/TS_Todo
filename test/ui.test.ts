import { describe, it, expect } from 'vitest';
import { formatDate, createTaskElement } from '../src/ui';
import type { Task } from '../src/types';
import { JSDOM } from 'jsdom';

// Setup a JSDOM environment to simulate a browser DOM for testing UI components.
const dom = new JSDOM('<!DOCTYPE html><html><body></body></html>');
(global as any).document = dom.window.document;
(global as any).HTMLElement = dom.window.HTMLElement;

// Group of tests for the 'ui.ts' module.
describe('ui.ts', () => {

  // Test suite for the formatDate utility function.
  describe('formatDate', () => {
    // Test case: ensure an ISO date string is formatted into a readable, locale-specific string.
    it('should format an ISO date string into a locale-specific string', () => {
      const isoString = '2024-01-01T12:00:00.000Z';
      // The output of toLocaleString can vary based on the system's locale,
      // so we primarily check its type and non-emptiness.
      const formattedDate = formatDate(isoString);
      expect(typeof formattedDate).toBe('string');
      expect(formattedDate.length).toBeGreaterThan(0);
    });
  });

  // Test suite for the createTaskElement function.
  describe('createTaskElement', () => {
    // Define a sample task object to be used for creating elements.
    const task: Task = {
      id: 'task-123',
      title: 'My Test Task',
      status: 'todo',
      priority: 'urgent',
      createdAt: new Date().toISOString()
    };

    // Create a task element using the sample task.
    const element = createTaskElement(task);

    // Test case: check if the created element is an <article> with the 'card' class.
    it('should create an article element with class "card"', () => {
      expect(element.tagName).toBe('ARTICLE');
      expect(element.classList.contains('card')).toBe(true);
    });

    // Test case: check if the element has the 'draggable' attribute set to true.
    it('should set the draggable attribute to true', () => {
      expect(element.draggable).toBe(true);
    });

    // Test case: check if the element's data-id attribute matches the task's id.
    it('should set the data-id attribute to the task id', () => {
      expect(element.dataset.id).toBe(task.id);
    });

    // Test case: verify the title element exists and displays the correct task title.
    it('should contain a title element with the correct text', () => {
      const titleEl = element.querySelector('.card-title');
      expect(titleEl).not.toBeNull(); // Ensure the title element exists
      expect(titleEl?.textContent).toBe(task.title); // Check its text content
    });

    // Test case: verify the priority element exists with the correct class and text.
    it('should contain a priority element with the correct class and text', () => {
        const priorityEl = element.querySelector('.card-priority span');
        expect(priorityEl).not.toBeNull(); // Ensure the priority element exists
        expect(priorityEl?.className).toContain(`priority-${task.priority}`); // Check its class
        expect(priorityEl?.textContent).toBe(task.priority); // Check its text content
    });

    // Test case: ensure the meta element displays the creation date when the task is not completed.
    it('should display the creation date when not completed', () => {
        const metaEl = element.querySelector('.card-meta');
        expect(metaEl).not.toBeNull(); // Ensure the meta element exists
        expect(metaEl?.textContent).toContain('Created:'); // Check for 'Created:' text
    });

    // Test case: ensure the meta element displays the completion date when the task is completed.
    it('should display the completion date when completed', () => {
        // Create a completed task for this specific test.
        const completedTask: Task = { ...task, status: 'done', completedAt: new Date().toISOString() };
        const completedElement = createTaskElement(completedTask);
        const metaEl = completedElement.querySelector('.card-meta');
        expect(metaEl).not.toBeNull(); // Ensure the meta element exists
        expect(metaEl?.textContent).toContain('Completed:'); // Check for 'Completed:' text
    });
  });
});