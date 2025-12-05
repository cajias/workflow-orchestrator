/**
 * Utility Functions Tests
 */
import { describe, it, expect } from 'vitest';

import { getStatusColor } from '../lib/utils';
import type { ExecutionStatus } from '../lib/types';

describe('Utility Functions', () => {
  describe('getStatusColor', () => {
    it('should return green colors for completed status', () => {
      const result = getStatusColor('completed');
      expect(result).toBe('bg-green-100 text-green-800');
    });

    it('should return red colors for failed status', () => {
      const result = getStatusColor('failed');
      expect(result).toBe('bg-red-100 text-red-800');
    });

    it('should return blue colors for running status', () => {
      const result = getStatusColor('running');
      expect(result).toBe('bg-blue-100 text-blue-800');
    });

    it('should return gray colors for cancelled status', () => {
      const result = getStatusColor('cancelled');
      expect(result).toBe('bg-gray-100 text-gray-800');
    });

    it('should return yellow colors for pending status', () => {
      const result = getStatusColor('pending');
      expect(result).toBe('bg-yellow-100 text-yellow-800');
    });

    it('should return yellow colors for unknown status (default)', () => {
      const result = getStatusColor('unknown' as ExecutionStatus);
      expect(result).toBe('bg-yellow-100 text-yellow-800');
    });

    it('should handle all valid ExecutionStatus values', () => {
      const statuses: ExecutionStatus[] = [
        'pending',
        'running',
        'completed',
        'failed',
        'cancelled',
      ];

      statuses.forEach((status) => {
        const result = getStatusColor(status);
        expect(result).toMatch(/^bg-\w+-\d+ text-\w+-\d+$/);
      });
    });
  });
});
