import styled, { css } from "styled-components";

type ButtonSize = "small" | "medium" | "large";
type ButtonVariation = "primary" | "secondary" | "danger";

interface ButtonOwnProps {
  size?: ButtonSize;
  variation?: ButtonVariation;
}

const sizes: Record<ButtonSize, ReturnType<typeof css>> = {
  small: css`
    font-size: 1.2rem;
    padding: 0.4rem 0.8rem;
    text-transform: uppercase;
    font-weight: 600;
    text-align: center;
  `,
  medium: css`
    font-size: 1.4rem;
    padding: 1.2rem 1.6rem;
    font-weight: 500;
  `,
  large: css`
    font-size: 1.6rem;
    padding: 1.2rem 2.4rem;
    font-weight: 500;
  `,
};

const variations: Record<ButtonVariation, ReturnType<typeof css>> = {
  primary: css`
    color: var(--color-brand-50);
    background-color: var(--color-brand-600);

    &:hover {
      background-color: var(--color-brand-700);
    }
  `,
  secondary: css`
    color: var(--color-grey-700);
    background: var(--color-grey-100);
    border: 1px solid var(--color-grey-400);

    &:hover {
      background-color: var(--color-grey-200);
      border-color: var(--color-grey-500);
    }
  `,
  danger: css`
    color: var(--color-red-100);
    background-color: var(--color-red-700);

    &:hover {
      background-color: var(--color-red-800);
    }
  `,
};

const Button = styled.button.withConfig({
  shouldForwardProp: (prop) => !["variation", "size"].includes(prop),
})<ButtonOwnProps>`
  border: none;
  border-radius: var(--border-radius-sm);
  box-shadow: var(--shadow-sm);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  /* GlobalStyles sets line-height: 0 on buttons that contain an icon */
  line-height: 1.4;

  & svg { flex-shrink: 0; }

  ${(props) => sizes[props.size!]}
  ${(props) => variations[props.variation!]}
`;

Button.defaultProps = {
  variation: "primary",
  size: "medium",
};

export default Button;
