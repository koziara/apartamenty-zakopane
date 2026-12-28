// the ready-made set of apartments for a group, drawn inside the widget's shadow root (outside React)
export type SetOption = { id: number; title: string; meta: string; difference: string };
export type SetRow = { id: number; title: string; meta: string; photo?: string; href?: string; price: string; tag?: string; options: SetOption[] };
export type SetView = {
  title: string;
  text: string;
  rows: SetRow[];
  changeLabel: string;
  detailsLabel: string;
  // index of the row whose alternatives are open, -1 for none
  open: number;
  summary?: { label: string; total: string; old: string; discount: string; note: string };
  action?: string;
  busy?: boolean;
  reset?: string;
};
export type SetHandlers = { onToggle: (row: number) => void; onSwap: (row: number, id: number) => void; onAction: () => void; onReset: () => void };

const element = <K extends keyof HTMLElementTagNameMap>(tag: K, className: string, ...children: (Node | string)[]) => {
  const el = document.createElement(tag);
  el.className = className;
  el.append(...children);
  return el;
};

// data-key lets the focus return to the same control after a redraw
const button = (className: string, label: string, key: string, onClick: () => void) => {
  const el = element('button', className, label);
  el.type = 'button';
  el.dataset.key = key;
  el.addEventListener('click', onClick);
  return el;
};

const photo = (src?: string) => {
  const box = element('span', 'site-set__photo');
  if (src) {
    const img = document.createElement('img');
    img.src = src;
    img.alt = '';
    box.append(img);
  }
  return box;
};

const drawRow = (row: SetRow, index: number, view: SetView, { onToggle, onSwap }: SetHandlers) => {
  const links = element('div', 'site-set__links');
  if (row.href) {
    const link = element('a', '', view.detailsLabel);
    link.href = row.href;
    link.target = '_blank';
    link.rel = 'noopener';
    links.append(link);
  }
  const open = view.open === index;
  if (row.options.length) {
    const change = button('site-set__change', view.changeLabel, `change-${index}`, () => onToggle(index));
    change.setAttribute('aria-expanded', String(open));
    change.setAttribute('aria-label', `${view.changeLabel}: ${row.title}`);
    links.append(change);
  }
  const name = element('strong', '', row.title);
  const item = element('li', 'site-set__row',
    photo(row.photo),
    element('div', 'site-set__info', name, element('span', '', row.meta), links),
    element('div', 'site-set__price', row.price, ...(row.tag ? [element('small', '', row.tag)] : [])));
  if (open) {
    item.append(element('div', 'site-set__options', ...row.options.map(option => {
      const choice = button('site-set__option', '', `option-${option.id}`, () => onSwap(index, option.id));
      choice.append(element('span', '', element('strong', '', option.title), element('small', '', option.meta)), element('b', '', option.difference));
      return choice;
    })));
  }
  return item;
};

export const drawSet = (box: HTMLElement, view: SetView, handlers: SetHandlers) => {
  const drawn = JSON.stringify(view);
  if (box.dataset.drawn === drawn) return;
  box.dataset.drawn = drawn;
  const focused = (box.getRootNode() as ShadowRoot).activeElement as HTMLElement | null;
  const key = focused && box.contains(focused) ? focused.dataset.key : undefined;

  const text = element('p', '', view.text);
  text.setAttribute('aria-live', 'polite');
  const parts: Node[] = [element('div', 'site-set__head', element('h2', '', view.title), text)];
  if (view.rows.length) parts.push(element('ul', 'site-set__rows', ...view.rows.map((row, i) => drawRow(row, i, view, handlers))));
  if (view.action) {
    const foot = element('div', 'site-set__foot');
    const { summary } = view;
    if (summary) {
      const before = summary.old ? [element('span', 'site-set__before', element('em', '', summary.discount), element('s', '', summary.old))] : [];
      foot.append(element('div', 'site-set__sum', element('span', '', summary.label), ...before, element('strong', '', summary.total), element('small', '', summary.note)));
    }
    const action = button('btn btn-main', view.action, 'action', handlers.onAction);
    action.disabled = !!view.busy;
    foot.append(element('div', 'site-set__actions', action, ...(view.reset ? [button('site-set__change', view.reset, 'reset', handlers.onReset)] : [])));
    parts.push(foot);
  }
  box.setAttribute('aria-busy', String(!!view.busy));
  box.replaceChildren(...parts);
  if (key) box.querySelector<HTMLElement>(`[data-key="${key}"]`)?.focus();
};
