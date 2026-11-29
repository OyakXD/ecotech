"use client";

import { useSyncExternalStore } from "react";
import { DEMO } from "../data/seed";

// Qual catador está "usando" o app. Hoje o perfil de demonstração é o João; o modo
// de teste (Ajustes do catador) troca por outro para simular dois catadores. Fica
// no navegador, fora do estado das coletas: é escolha de quem testa, não dado do negócio.
const CHAVE = "ecotech-catador-ativo";
const assinantes = new Set<() => void>();
let reserva: string | null = null;
let storageIndisponivel = false;

function ler(): string {
  if (typeof window === "undefined") return DEMO.catador;
  if (!storageIndisponivel) {
    try {
      return window.localStorage.getItem(CHAVE) ?? DEMO.catador;
    } catch {
      storageIndisponivel = true;
    }
  }
  return reserva ?? DEMO.catador;
}

export function definirCatadorAtivo(id: string): void {
  reserva = id === DEMO.catador ? null : id;
  if (!storageIndisponivel && typeof window !== "undefined") {
    try {
      if (id === DEMO.catador) window.localStorage.removeItem(CHAVE);
      else window.localStorage.setItem(CHAVE, id);
    } catch {
      storageIndisponivel = true;
    }
  }
  for (const a of [...assinantes]) a();
}

function assinar(callback: () => void): () => void {
  assinantes.add(callback);
  const aoMudar = (e: StorageEvent) => {
    if (e.key === CHAVE || e.key === null) callback();
  };
  window.addEventListener("storage", aoMudar);
  return () => {
    assinantes.delete(callback);
    window.removeEventListener("storage", aoMudar);
  };
}

export function useCatadorAtivoId(): string {
  return useSyncExternalStore(assinar, ler, () => DEMO.catador);
}
