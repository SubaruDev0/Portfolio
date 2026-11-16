/// <reference types="astro/client" />

declare namespace App {
  interface Locals {
    /** True when the request carries a valid signed admin session cookie. */
    isAdmin: boolean;
  }
}
