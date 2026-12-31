import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('App', () => {
  it('renders the board with toolbar and seven tableau columns', () => {
    const html = renderToString(<App />);
    expect(html).toContain('Solitaire');
    expect(html).toContain('Nieuw spel');
    expect(html.match(/tableau-column/g)).toHaveLength(7);
  });
});
