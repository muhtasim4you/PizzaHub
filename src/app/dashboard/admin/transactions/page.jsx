"use client";

import { useEffect, useState } from "react";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";

function formatAmount(amount, currency) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: (currency || "usd").toUpperCase(),
  }).format((amount || 0) / 100);
}

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    apiFetch("/api/admin/transactions", { authenticated: true })
      .then((data) => {
        if (active) setTransactions(data?.transactions || []);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <DashboardShell role="admin" title="Transactions">
      <section className="dash-panel">
        <div className="panel-heading"><h2>Payment history</h2></div>
        {loading ? (
          <div className="empty-state"><p>Loading transactions...</p></div>
        ) : error ? (
          <div className="empty-state" role="alert"><p>{error}</p></div>
        ) : transactions.length === 0 ? (
          <div className="empty-state"><h2>No transactions yet</h2></div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Vendor</th><th>Plan</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
              <tbody>
                {transactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td>{transaction.vendorName || "Vendor"}</td>
                    <td>Premium subscription</td>
                    <td>{formatAmount(transaction.amount, transaction.currency)}</td>
                    <td>
                      <span className={`status ${transaction.status === "paid" ? "accepted" : "cancelled"}`}>
                        {transaction.status}
                      </span>
                    </td>
                    <td>{new Date(transaction.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </DashboardShell>
  );
}
