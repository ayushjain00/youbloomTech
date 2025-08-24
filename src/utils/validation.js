export const validatePhoneNumber = (phoneNumber) => {
  const phoneReg = /^\+254\d{9}$/;
  
  if (!phoneNumber) {
    return { isValid: false, error: 'Phone number is required' };
  }
  
  if (!phoneNumber.startsWith('+254')) {
    return { isValid: false, error: 'Phone number must start with +254' };
  }
  
  if (!phoneReg.test(phoneNumber)) {
    return { isValid: false, error: 'Phone number must be in format +254XXXXXXXXX' };
  }
  
  return { isValid: true, error: null };
};

export const filterItems = (items, searchTerm, searchFields = []) => {
  if (!searchTerm.trim()) {
    return items;
  }
  
  const lowerSearchTerm = searchTerm.toLowerCase();
  
  return items.filter(item => {
    if (searchFields.length > 0) {
      return searchFields.some(field => {
        const value = item[field];
        return value && value.toString().toLowerCase().includes(lowerSearchTerm);
      });
    }
    
    return Object.values(item).some(value => {
      if (value === null || value === undefined) return false;
      return value.toString().toLowerCase().includes(lowerSearchTerm);
    });
  });
};

export const formatPhoneNumber = (phoneNumber) => {
  if (!phoneNumber) return '';
    const cleaned = phoneNumber.replace(/[^\d+]/g, '');
  
  if (cleaned.startsWith('+254')) {
    return cleaned;
  }
  
  if (cleaned.startsWith('254')) {
    return `+${cleaned}`;
  }
  
  if (cleaned.length === 9 && !cleaned.startsWith('0')) {
    return `+254${cleaned}`;
  }
  
  return phoneNumber;
};
