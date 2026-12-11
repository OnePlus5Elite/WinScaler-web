import type { Metadata } from "next";
import { ShieldCheck, UserRound } from "lucide-react";
import { ProfileClient } from "@/components/profile-client";
import { Tag } from "@/components/ui";

export const metadata: Metadata = {
  title: "Профиль",
  description:
    "Личный кабинет Winlator Community: локальные отчёты, конфигурации, избранные игры и настройки.",
};

export default function ProfilePage() {
  return (
    <div className="container">
      <section className="page-hero">
        <span className="eyebrow">Личный кабинет</span>
        <h1>Ваш вклад в общую базу</h1>
        <p>
          Отчёты, конфигурации Winlator, избранные игры — в одном месте. Локальный демо-режим
          не требует сервера и хранит данные только в браузере.
        </p>
        <div className="hero-trust" style={{ marginTop: 16 }}>
          <Tag tone="gold">
            <UserRound size={12} /> Демо-авторизация
          </Tag>
          <Tag tone="green">
            <ShieldCheck size={12} /> SHA-256 локально
          </Tag>
          <Tag>Supabase-ready</Tag>
        </div>
      </section>

      <ProfileClient />
    </div>
  );
}
