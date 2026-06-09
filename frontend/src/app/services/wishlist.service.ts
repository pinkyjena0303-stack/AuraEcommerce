import { Injectable, signal, computed } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class WishlistService {
  private ids = signal<Set<string>>(new Set());

  isWishlisted(id: string): boolean {
    return this.ids().has(id);
  }

  toggle(id: string): boolean {
    const cur = new Set(this.ids());
    if (cur.has(id)) { cur.delete(id); } else { cur.add(id); }
    this.ids.set(cur);
    return cur.has(id);
  }

  count = computed(() => this.ids().size);
}
