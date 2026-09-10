import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, test, expect, vi } from "vitest";
import ExercicioCard from "../ExercicioCard";

function renderCard(props = {}) {
  const onChangeTipo = vi.fn();
  const onChangeDuracao = vi.fn();

  render(
    <ExercicioCard
      tipo=""
      duracao=""
      onChangeTipo={onChangeTipo}
      onChangeDuracao={onChangeDuracao}
      {...props}
    />,
  );

  return { onChangeTipo, onChangeDuracao };
}

describe("ExercicioCard", () => {
  test("o campo de minutos não fica desabilitado mesmo sem tipo escolhido", () => {
    renderCard();
    const campoMinutos = screen.getByPlaceholderText("30");
    expect(campoMinutos).not.toBeDisabled();
  });

  test("digitar minutos chama onChangeDuracao com o valor certo", async () => {
    const user = userEvent.setup();
    const { onChangeDuracao } = renderCard();

    const campoMinutos = screen.getByPlaceholderText("30");
    await user.type(campoMinutos, "5");

    expect(onChangeDuracao).toHaveBeenCalledWith("5");
  });

  test("escolher um tipo de exercício chama onChangeTipo", async () => {
    const user = userEvent.setup();
    const { onChangeTipo } = renderCard();

    const select = screen.getByDisplayValue("Nenhum");
    await user.selectOptions(select, "Corrida");

    expect(onChangeTipo).toHaveBeenCalledWith("Corrida");
  });
});
