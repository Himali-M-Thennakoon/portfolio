import type { Challenge } from "@/types/portfolio";

export const challenges: Challenge[] = [
  {
    id: "authentication",
    category: "Functional testing",
    scenario: "A user enters an incorrect password on the sign-in page.",
    expected: "The user must not be authenticated.",
    options: [
      { id: "denied", label: "Access is denied", isDefect: false },
      { id: "message", label: "An error message appears", isDefect: false },
      { id: "dashboard", label: "The dashboard opens", isDefect: true },
    ],
    explanation: "Opening the dashboard after failed authentication is a security defect.",
  },
  {
    id: "email-validation",
    category: "Input validation",
    scenario: "A visitor submits an invalid email address during registration.",
    expected: "The invalid email must prevent registration.",
    options: [
      { id: "validation", label: "A validation message is displayed", isDefect: false },
      { id: "prevented", label: "Form submission is prevented", isDefect: false },
      { id: "account", label: "An account is created", isDefect: true },
    ],
    explanation: "Creating an account from an invalid email bypasses required input validation.",
  },
  {
    id: "duplicate-payment",
    category: "Business logic",
    scenario: "The payment button is clicked twice in rapid succession.",
    expected: "Duplicate payments must not be created.",
    options: [
      { id: "two", label: "Two payments are processed", isDefect: true },
      { id: "blocked", label: "The second submission is prevented", isDefect: false },
      { id: "one", label: "A single order is created", isDefect: false },
    ],
    explanation: "Processing two payments from one action is a duplicate transaction defect.",
  },
];
