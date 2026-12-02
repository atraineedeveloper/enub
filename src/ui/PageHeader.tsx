import styled from "styled-components";
import type { ReactNode } from "react";

const Box = styled.header`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 1.6rem;
  margin-bottom: 2rem;

  .text {
    flex: 1 1 32rem;
    min-width: 0;
    display: grid;
    gap: 0.4rem;
  }
  h1 {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 1rem;
    font-size: 2.6rem;
    font-weight: 700;
    letter-spacing: -0.02em;
    line-height: 1.2;
  }
  .count {
    font-size: 1.25rem;
    font-weight: 700;
    letter-spacing: 0;
    padding: 0.2rem 0.9rem;
    border-radius: 999px;
    border: 1px solid var(--color-grey-200);
    background: var(--color-grey-0);
    color: var(--color-grey-500);
    font-variant-numeric: tabular-nums;
  }
  p {
    font-size: 1.4rem;
    color: var(--color-grey-500);
    max-width: 72ch;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.8rem;
  }

  @media (max-width: 640px) {
    h1 { font-size: 2.2rem; }
    .actions { width: 100%; }
    .actions > * { flex: 1; }
  }
`;

interface PageHeaderProps {
  title: string;
  count?: number;
  description?: ReactNode;
  actions?: ReactNode;
}

// Shared top of every records page: title, record count, one-line
// description and the page's actions (primary action last, on the right).
function PageHeader({ title, count, description, actions }: PageHeaderProps) {
  return (
    <Box>
      <div className="text">
        <h1>
          {title}
          {typeof count === "number" && <span className="count" aria-label={`${count} registros`}>{count}</span>}
        </h1>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="actions">{actions}</div>}
    </Box>
  );
}

export default PageHeader;
