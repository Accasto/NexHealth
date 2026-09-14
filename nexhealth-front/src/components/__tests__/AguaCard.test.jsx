import { render, screen, fireEvent } from "@testing-library/react";
import { describe, test, expect, vi } from "vitest";
import AguaCard from "../AguaCard";

describe("AguaCard", () => {
  test("renderiza o título de água", () => {
    render(
      <AguaCard
        value={2.5}
        onChange={vi.fn()}
        isLoading={false}
      />
    );

    expect(screen.getByText(/água|water/i)).toBeInTheDocument();
  });

  test("renderiza o valor em litros", () => {
    render(
      <AguaCard
        value={2.5}
        onChange={vi.fn()}
        isLoading={false}
      />
    );

    expect(screen.getByDisplayValue("2.5")).toBeInTheDocument();
  });

  test("renderiza com valor zero", () => {
    render(
      <AguaCard
        value={0}
        onChange={vi.fn()}
        isLoading={false}
      />
    );

    expect(screen.getByDisplayValue("0")).toBeInTheDocument();
  });

  test("renderiza com estado de carregamento", () => {
    const onChange = vi.fn();
    render(
      <AguaCard
        value={2.5}
        onChange={onChange}
        isLoading={true}
      />
    );

    const input = screen.getByDisplayValue("2.5");
    expect(input).toBeDisabled();
  });

  test("chama onChange quando o valor é alterado", () => {
    const onChange = vi.fn();
    render(
      <AguaCard
        value={2}
        onChange={onChange}
        isLoading={false}
      />
    );

    const input = screen.getByDisplayValue("2");
    fireEvent.change(input, { target: { value: "3" } });

    expect(onChange).toHaveBeenCalled();
  });

  test("renderiza ícone de água", () => {
    const { container } = render(
      <AguaCard
        value={2.5}
        onChange={vi.fn()}
        isLoading={false}
      />
    );

    const icon = container.querySelector("svg") || container.textContent.includes("💧");
    expect(icon).toBeTruthy();
  });

  test("renderiza limite máximo de água", () => {
    render(
      <AguaCard
        value={3}
        onChange={vi.fn()}
        isLoading={false}
      />
    );

    const input = screen.getByDisplayValue("3");
    expect(input.max).toBeLessThanOrEqual("20");
  });

  test("aceita valores decimais", () => {
    render(
      <AguaCard
        value={1.5}
        onChange={vi.fn()}
        isLoading={false}
      />
    );

    expect(screen.getByDisplayValue("1.5")).toBeInTheDocument();
  });
});
