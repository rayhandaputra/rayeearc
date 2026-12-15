export type WishEntry = {
  id: string;
  name: string;
  message: string;
  createdAt: string;
};

export type WishActionResult = {
  ok?: boolean;
  error?: string;
  wish?: WishEntry;
};
