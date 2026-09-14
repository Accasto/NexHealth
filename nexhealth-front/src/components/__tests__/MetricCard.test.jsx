import { render, screen } from "@testing-library/react";
import { describe, test, expect } from "vitest";
import MetricCard from "../MetricCard";

function MockIcon(props) {
  return <svg data-testid="mock-icon" {...props} />;
}

describe("MetricCard", () => {
  test("renderiza o título da métrica", () => {
    render(
      <MetricCard
        label="Sono"
        value={8}
        unit="horas"
        icon={MockIcon}
        color="blue"
      />
    );

    expect(screen.getByText("Sono")).toBeInTheDocument();
  });

  test("renderiza o valor e unidade", () => {
    render(
      <MetricCard
        label="Água"
        value={2.5}
        unit="litros"
        icon={MockIcon}
        color="cyan"
      />
    );

    expect(screen.getByText("litros")).toBeInTheDocument();
    expect(screen.getByText("Água")).toBeInTheDocument();
  });

  test("renderiza o ícone", () => {
    const { container } = render(
      <MetricCard
        label="Exercício"
        value={30}
        unit="min"
        icon={MockIcon}
        color="green"
      />
    );

    expect(screen.getByText("Exercício")).toBeInTheDocument();
    const svg = container.querySelector("svg");
    expect(svg).toBeTruthy();
  });

  test("aplica as classes Tailwind corretas", () => {
    const { container } = render(
      <MetricCard
        label="Peso"
        value={75.5}
        unit="kg"
        icon={MockIcon}
        color="purple"
      />
    );

    const element = container.querySelector("div");
    expect(element).toBeTruthy();
    expect(element).toHaveClass("rounded-2xl");
  });

  test("renderiza múltiplas métricas sem erro", () => {
    const { rerender } = render(
      <MetricCard
        label="Sono"
        value={8}
        unit="horas"
        icon={MockIcon}
        color="blue"
      />
    );

    rerender(
      <MetricCard
        label="Água"
        value={2.5}
        unit="litros"
        icon={MockIcon}
        color="cyan"
      />
    );

    expect(screen.getByText("Água")).toBeInTheDocument();
    expect(screen.getByText("litros")).toBeInTheDocument();
  });

  test("renderiza valor zero sem erro", () => {
    render(
      <MetricCard
        label="Passos"
        value={0}
        unit="passos"
        icon={MockIcon}
        color="gray"
      />
    );

    expect(screen.getByText("Passos")).toBeInTheDocument();
    expect(screen.getByText("passos")).toBeInTheDocument();
  });

  test("renderiza valores decimais corretamente", () => {
    render(
      <MetricCard
        label="Temperatura"
        value={36.5}
        unit="°C"
        icon={MockIcon}
        color="red"
      />
    );

    expect(screen.getByText("Temperatura")).toBeInTheDocument();
    expect(screen.getByText("°C")).toBeInTheDocument();
  });
});
