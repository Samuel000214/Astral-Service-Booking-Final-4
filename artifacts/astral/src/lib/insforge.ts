import { createClient } from '@insforge/sdk';

export const insforge = createClient({
  baseUrl: 'https://j9x4nqwm.ap-southeast.insforge.app',
  anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3OC0xMjM0LTU2NzgtOTBhYi1jZGVmMTIzNDU2NzgiLCJlbWFpbCI6ImFub25AaW5zZm9yZ2UuY29tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMwNDU4NTB9.n4IijNzzI6kE6QtZESDEJIj4Aco3cUivQySsjdwlzXk',
  persistSession: true,
  autoRefreshToken: true,
});
