import { validatePhoneNumber, filterItems, formatPhoneNumber } from '../validation';

describe('Validation Utilities', () => {
  describe('validatePhoneNumber', () => {
    test('should validate correct Kenya phone number format', () => {
      const result = validatePhoneNumber('+254712345678');
      expect(result.isValid).toBe(true);
      expect(result.error).toBeNull();
    });

    test('should reject phone number without country code', () => {
      const result = validatePhoneNumber('712345678');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Phone number must start with +254');
    });

    test('should reject phone number with wrong country code', () => {
      const result = validatePhoneNumber('+1234567890');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Phone number must start with +254');
    });

    test('should reject phone number that is too short', () => {
      const result = validatePhoneNumber('+25412345');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Phone number must be in format +254XXXXXXXXX');
    });

    test('should reject phone number that is too long', () => {
      const result = validatePhoneNumber('+2541234567890');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Phone number must be in format +254XXXXXXXXX');
    });

    test('should reject empty phone number', () => {
      const result = validatePhoneNumber('');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Phone number is required');
    });

    test('should reject null phone number', () => {
      const result = validatePhoneNumber(null);
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Phone number is required');
    });

    test('should reject undefined phone number', () => {
      const result = validatePhoneNumber(undefined);
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Phone number is required');
    });
  });

  describe('filterItems', () => {
    const mockItems = [
      { id: 1, name: 'John Doe', email: 'john@example.com', company: { name: 'Tech Corp' } },
      { id: 2, name: 'Jane Smith', email: 'jane@example.com', company: { name: 'Design Inc' } },
      { id: 3, name: 'Bob Johnson', email: 'bob@example.com', company: { name: 'Marketing LLC' } },
    ];

    test('should return all items when search term is empty', () => {
      const result = filterItems(mockItems, '');
      expect(result).toEqual(mockItems);
    });

    test('should return all items when search term is only whitespace', () => {
      const result = filterItems(mockItems, '   ');
      expect(result).toEqual(mockItems);
    });

    test('should filter items by name', () => {
      const result = filterItems(mockItems, 'john');
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('John Doe');
    });

    test('should filter items by email', () => {
      const result = filterItems(mockItems, 'jane@example.com');
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('Jane Smith');
    });

    test('should filter items by company name', () => {
      const result = filterItems(mockItems, 'tech');
      expect(result).toHaveLength(1);
      expect(result[0].company.name).toBe('Tech Corp');
    });

    test('should filter items case-insensitively', () => {
      const result = filterItems(mockItems, 'JOHN');
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('John Doe');
    });

    test('should filter items with partial matches', () => {
      const result = filterItems(mockItems, 'joh');
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('John Doe');
    });

    test('should filter items by specific search fields', () => {
      const result = filterItems(mockItems, 'tech', ['company.name']);
      expect(result).toHaveLength(1);
      expect(result[0].company.name).toBe('Tech Corp');
    });

    test('should not find matches when searching in wrong fields', () => {
      const result = filterItems(mockItems, 'tech', ['name']);
      expect(result).toHaveLength(0);
    });

    test('should handle items with null values', () => {
      const itemsWithNull = [
        { id: 1, name: 'John', email: null },
        { id: 2, name: 'Jane', email: 'jane@example.com' },
      ];
      const result = filterItems(itemsWithNull, 'jane');
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('Jane');
    });

    test('should handle items with undefined values', () => {
      const itemsWithUndefined = [
        { id: 1, name: 'John', email: undefined },
        { id: 2, name: 'Jane', email: 'jane@example.com' },
      ];
      const result = filterItems(itemsWithUndefined, 'jane');
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('Jane');
    });

    test('should return empty array when no items match', () => {
      const result = filterItems(mockItems, 'xyz123');
      expect(result).toHaveLength(0);
    });
  });

  describe('formatPhoneNumber', () => {
    test('should return empty string for null input', () => {
      const result = formatPhoneNumber(null);
      expect(result).toBe('');
    });

    test('should return empty string for undefined input', () => {
      const result = formatPhoneNumber(undefined);
      expect(result).toBe('');
    });

    test('should return empty string for empty string input', () => {
      const result = formatPhoneNumber('');
      expect(result).toBe('');
    });

    test('should keep already formatted +254 number', () => {
      const result = formatPhoneNumber('+254712345678');
      expect(result).toBe('+254712345678');
    });

    test('should add + to 254 number', () => {
      const result = formatPhoneNumber('254712345678');
      expect(result).toBe('+254712345678');
    });

    test('should add +254 to 9-digit number', () => {
      const result = formatPhoneNumber('712345678');
      expect(result).toBe('+254712345678');
    });

    test('should not add +254 to number starting with 0', () => {
      const result = formatPhoneNumber('0712345678');
      expect(result).toBe('0712345678');
    });

    test('should remove non-digit characters except +', () => {
      const result = formatPhoneNumber('+254-712-345-678');
      expect(result).toBe('+254712345678');
    });

    test('should handle mixed characters', () => {
      const result = formatPhoneNumber('+254 712 345 678');
      expect(result).toBe('+254712345678');
    });
  });
});
