"use client";

import { motion } from "framer-motion";
import { Modal } from "./Modal";
import { PrimaryButton } from "./PrimaryButton";

export function LevelUpModal({
  open,
  level,
  onClose,
}: {
  open: boolean;
  level: number;
  onClose: () => void;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="LEVEL UP!"
      footer={
        <PrimaryButton onClick={onClose}>Круто!</PrimaryButton>
      }
    >
      <motion.div
        className="flex flex-col items-center gap-3 py-2 text-center"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 320, damping: 22 }}
      >
        <motion.span
          className="text-5xl"
          animate={{ rotate: [0, -8, 8, 0], scale: [1, 1.1, 1] }}
          transition={{ repeat: 2, duration: 0.5 }}
          aria-hidden
        >
          ⭐
        </motion.span>
        <p className="text-lg font-bold text-amber-200">
          Теперь ты уровень {level}!
        </p>
        <p className="text-sm text-white/75">
          Каждые 100 XP открывают новый уровень. Продолжай побеждать ИИ и копи
          награды.
        </p>
      </motion.div>
    </Modal>
  );
}
