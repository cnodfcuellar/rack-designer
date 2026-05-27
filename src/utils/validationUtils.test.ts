import { describe, it, expect } from 'vitest';
import { isValidIPv4, isValidMAC } from './validationUtils';

describe('validationUtils', () => {
  describe('isValidIPv4', () => {
    it('debería retornar true para IPs válidas', () => {
      expect(isValidIPv4('192.168.1.1')).toBe(true);
      expect(isValidIPv4('10.0.0.5')).toBe(true);
      expect(isValidIPv4('255.255.255.255')).toBe(true);
      expect(isValidIPv4('0.0.0.0')).toBe(true);
    });

    it('debería retornar false para IPs inválidas', () => {
      expect(isValidIPv4('256.1.1.1')).toBe(false);
      expect(isValidIPv4('192.168.1')).toBe(false);
      expect(isValidIPv4('hola.mundo.1.1')).toBe(false);
      expect(isValidIPv4('192.168.1.999')).toBe(false);
    });
  });

  describe('isValidMAC', () => {
    it('debería retornar true para direcciones MAC válidas', () => {
      expect(isValidMAC('00:1A:2B:3C:4D:5E')).toBe(true);
      expect(isValidMAC('00-1A-2B-3C-4D-5E')).toBe(true);
      expect(isValidMAC('a1:b2:c3:d4:e5:f6')).toBe(true);
    });

    it('debería retornar false para direcciones MAC inválidas', () => {
      expect(isValidMAC('00:1A:2B:3C:4D')).toBe(false);
      expect(isValidMAC('00:1A:2B:3C:4D:5E:6F')).toBe(false);
      expect(isValidMAC('XX:YY:ZZ:11:22:33')).toBe(false);
      expect(isValidMAC('001A2B3C4D5E')).toBe(false);
    });
  });
});
