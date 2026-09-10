import { renderHook, act } from "@testing-library/react";
import { describe, test, expect, beforeEach } from "vitest";
import useMetaPersistida from "../useMetaPersistida";

describe("useMetaPersistida", () => {
    beforeEach(() => {
        window.localStorage.clear();
    });

    test("usa o valor padrão quando não tem nada salvo", () => {
        const { result } = renderHook(() =>
            useMetaPersistida("nexhealth:teste_meta", 60),
        );

        expect(result.current[0]).toBe(60);
    });

    test("salva o novo valor no localStorage ao atualizar", () => {
        const { result } = renderHook(() =>
            useMetaPersistida("nexhealth:teste_meta", 60),
        );

        act(() => {
            result.current[1](90);
        });

        expect(result.current[0]).toBe(90);
        expect(window.localStorage.getItem("nexhealth:teste_meta")).toBe("90");
    });

    test("carrega o valor salvo em uma nova instância do hook", () => {
        window.localStorage.setItem("nexhealth:teste_meta", "120");

        const { result } = renderHook(() =>
            useMetaPersistida("nexhealth:teste_meta", 60),
        );

        expect(result.current[0]).toBe(120);
    });
});
