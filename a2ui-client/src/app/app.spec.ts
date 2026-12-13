import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from './app';

describe('App A2UI rendering', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it.each(['references', 'embedded'] as const)(
    'renders %s children and sends button actions',
    async (format) => {
      const title = { id: 'title', type: 'Text', text: 'Laptop Pro - Riepilogo Ordine', variant: 'h3' };
      const body = {
        id: 'body',
        type: 'Text',
        text: "Hai selezionato il Laptop Pro al prezzo di 1899,00€. Sei sicuro di voler completare l'acquisto?",
        variant: 'body',
      };
      const button = {
        id: 'btn_conferma',
        type: 'Button',
        label: 'Conferma Acquisto',
        action: 'confirm_purchase',
      };
      const cancel = {
        id: 'btn_annulla',
        type: 'Button',
        label: 'Annullare Ordine',
        action: 'cancel_purchase',
      };
      const children = [title, body, button, cancel];
      const surface = {
        surfaceId: 'main',
        root: 'root-card',
        components: [
          {
            id: 'root-card',
            type: 'Card',
            children: format === 'references' ? children.map((child) => child.id) : children,
          },
          ...(format === 'references' ? children : []),
        ],
      };
      const fetchMock = vi.fn().mockResolvedValue({ json: async () => surface });
      vi.stubGlobal('fetch', fetchMock);
      const fixture = TestBed.createComponent(App);
      await fixture.whenStable();

      const element: HTMLElement = fixture.nativeElement;
      const input = element.querySelector('input')!;
      input.value = 'Crea un riepilogo';
      input.dispatchEvent(new Event('input'));
      element.querySelector('form')!.dispatchEvent(new Event('submit'));
      await fixture.whenStable();

      expect(element.querySelector('h3')?.textContent).toContain(title.text);
      expect(element.querySelector('p')?.textContent).toContain(body.text);
      const actionButton = Array.from(element.querySelectorAll('button'))
        .find((candidate) => candidate.textContent?.includes(button.label));
      expect(actionButton).toBeDefined();
      expect(Array.from(element.querySelectorAll('button'))
        .some((candidate) => candidate.textContent?.includes(cancel.label))).toBe(true);
      actionButton!.click();
      await fixture.whenStable();
      expect(JSON.parse(fetchMock.mock.calls[1][1].body)).toEqual({ userAction: 'confirm_purchase' });
    },
  );
});
