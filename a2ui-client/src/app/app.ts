import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { JsonPipe } from '@angular/common';

interface A2uiComponent {
  id: string;
  type: 'Card' | 'Text' | 'Button';
  children?: (string | A2uiComponent)[];
  text?: string;
  variant?: 'h3' | 'body';
  label?: string;
  action?: string;
}

interface A2uiSurface {
  surfaceId: string;
  root: string;
  components: A2uiComponent[];
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule, JsonPipe],
  template: `
    <main style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; max-width: 1000px; margin: 2rem auto; font-family: system-ui;">

      <!-- Colonna sinistra: Prompt + UI renderizzata da A2UI -->
      <section>
        <h2>Angular + A2UI + .NET</h2>

        <form (ngSubmit)="askAgent()" style="display: flex; gap: 0.5rem; margin-bottom: 1.5rem;">
          <input
            [(ngModel)]="prompt"
            name="prompt"
            placeholder="Es: Crea una card per prenotare un tavolo per 2 stasera"
            [disabled]="loading()"
            style="flex: 1; padding: 0.5rem;"
          />
          <button type="submit" [disabled]="loading() || !prompt.trim()">
            {{ loading() ? '...' : 'Genera UI' }}
          </button>
        </form>

        <!-- Renderer A2UI -->
        @if (rootComponent(); as root) {
          <div style="border: 2px solid #2563eb; border-radius: 10px; padding: 1.5rem; background: #f8fafc;">
            @for (child of root.children ?? []; track child) {
              @if (resolveComponent(child); as comp) {
                @switch (comp.type) {
                  @case ('Text') {
                    @if (comp.variant === 'h3') {
                      <h3 style="margin-top: 0;">{{ comp.text }}</h3>
                    } @else {
                      <p>{{ comp.text }}</p>
                    }
                  }
                  @case ('Button') {
                    <button
                      (click)="triggerAction(comp.action!)"
                      [disabled]="loading()"
                      style="margin-right: 0.5rem; padding: 0.5rem 1rem; background: #2563eb; color: white; border: none; border-radius: 6px; cursor: pointer;"
                    >
                      {{ comp.label }}
                    </button>
                  }
                }
              }
            }
          </div>
        } @else {
          <p style="color: #666;">Invia un prompt per far generare una UI all'agente.</p>
        }
      </section>

      <!-- Colonna destra: Payload A2UI grezzo (utile per la demo) -->
      <section>
        <h3>Payload A2UI ricevuto</h3>
        <pre style="background: #1e293b; color: #e2e8f0; padding: 1rem; border-radius: 8px; overflow: auto; min-height: 300px; font-size: 0.85rem;">{{ surface() | json }}</pre>
      </section>

    </main>
  `,
})
export class App {
  protected prompt = '';
  protected readonly loading = signal(false);
  protected readonly surface = signal<A2uiSurface | null>(null);

  // Indicizza i componenti per ID (modello adjacency list di A2UI)
  protected readonly componentMap = computed(() => {
    const map = new Map<string, A2uiComponent>();
    for (const c of this.surface()?.components ?? []) {
      map.set(c.id, c);
    }
    return map;
  });

  protected readonly rootComponent = computed(() => {
    const s = this.surface();
    return s ? this.componentMap().get(s.root) ?? null : null;
  });

  protected resolveComponent(child: string | A2uiComponent): A2uiComponent | undefined {
    return typeof child === 'string' ? this.componentMap().get(child) : child;
  }

  protected async askAgent(): Promise<void> {
    if (!this.prompt.trim() || this.loading()) return;
    await this.callBackend({ prompt: this.prompt.trim() });
    this.prompt = '';
  }

  protected async triggerAction(action: string): Promise<void> {
    if (this.loading()) return;
    await this.callBackend({ userAction: action });
  }

  private async callBackend(payload: { prompt?: string; userAction?: string }): Promise<void> {
    this.loading.set(true);
    try {
      const res = await fetch('http://localhost:5000/a2ui', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data: A2uiSurface = await res.json();
      this.surface.set(data);
    } finally {
      this.loading.set(false);
    }
  }
}
