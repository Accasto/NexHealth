import { render, screen, fireEvent } from "@testing-library/react";
import { describe, test, expect, vi } from "vitest";
import SonoCard from "../SonoCard";

describe("SonoCard", () => {
  test("renderiza o título de sono", () => {
    render(
      <SonoCard
        value={8}
        onChange={vi.fn()}
        isLoading={false}
      />
    );

    expect(screen.getByText(/sono|sleep/i)).toBeInTheDocument();
  });

  test("renderiza o valor atual", () => {
    render(
      <SonoCard
        value={7.5}
        onChange={vi.fn()}
        isLoading={false}
      />
    );

    expect(screen.getByDisplayValue("7.5")).toBeInTheDocument();
  });

  test("renderiza com valor zero", () => {
    render(
      <SonoCard
        value={0}
        onChange={vi.fn()}
        isLoading={false}
      />
    );

    expect(screen.getByDisplayValue("0")).toBeInTheDocument();
  });

  test("renderiza com estado de carregamento", () => {
    render(
      <SonoCard
        value={8}
        onChange={vi.fn()}
        isLoading={true}
      />
    );

    const input = screen.getByDisplayValue("8");
    expect(input).toBeDisabled();
  });

  test("chama onChange quando o valor é alterado", () => {
    const onChange = vi.fn();
    render(
      <SonoCard
        value={8}
        onChange={onChange}
        isLoading={false}
      />
    );

    const input = screen.getByDisplayValue("8");
    fireEvent.change(input, { target: { value: "9" } });

    expect(onChange).toHaveBeenCalled();
  });

  test("renderiza ícone de sono", () => {
    const { container } = render(
      <SonoCard
        value={8}
        onChange={vi.fn()}
        isLoading={false}
      />
    );

    const icon = container.querySelector("svg") || container.textContent.includes("😴");
    expect(icon).toBeTruthy();
  });

  test("renderiza unidade de horas", () => {
    const { container } = render(
      <SonoCard
        value={8}
        onChange={vi.fn()}
        isLoading={false}
      />
    );

    expect(container.textContent).toMatch(/horas dormidas/i);
  });
});
