export interface Transactions {
  read<T>(operation: () => T): T;
  write<T>(operation: () => T): T;
}
