import { render, screen } from "@testing-library/react";
import { describe, test, expect } from "vitest";
import MetricCard from "../MetricCard";

describe("MetricCard", () => {
  test("renderiza o título da métrica", () => {
    render(
      <MetricCard
        label="Sono"
        value={8}
        unit="horas"
        icon="😴"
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
        icon="💧"
        color="cyan"
      />
    );

    expect(screen.getByText("2.5")).toBeInTheDocument();
    expect(screen.getByText("litros")).toBeInTheDocument();
  });

  test("renderiza o ícone", () => {
    render(
      <MetricCard
        label="Exercício"
        value={30}
        unit="min"
        icon="🏃"
        color="green"
      />
    );

    expect(screen.getByText("🏃")).toBeInTheDocument();
  });

  test("aplica as classes Tailwind corretas", () => {
    const { container } = render(
      <MetricCard
        label="Peso"
        value={75.5}
        unit="kg"
        icon="⚖️"
        color="purple"
      />
    );

    const element = container.querySelector("div");
    expect(element).toHaveClass("bg-gray-900");
  });

  test("renderiza múltiplas métricas sem erro", () => {
    const { rerender } = render(
      <MetricCard
        label="Sono"
        value={8}
        unit="horas"
        icon="😴"
        color="blue"
      />
    );

    rerender(
      <MetricCard
        label="Água"
        value={2.5}
        unit="litros"
        icon="💧"
        color="cyan"
      />
    );

    expect(screen.getByText("Água")).toBeInTheDocument();
    expect(screen.getByText("2.5")).toBeInTheDocument();
  });

  test("renderiza valor zero sem erro", () => {
    render(
      <MetricCard
        label="Passos"
        value={0}
        unit="passos"
        icon="🚶"
        color="gray"
      />
    );

    expect(screen.getByText("0")).toBeInTheDocument();
  });

  test("renderiza valores decimais corretamente", () => {
    render(
      <MetricCard
        label="Temperatura"
        value={36.5}
        unit="°C"
        icon="🌡️"
        color="red"
      />
    );

    expect(screen.getByText("36.5")).toBeInTheDocument();
  });
});
