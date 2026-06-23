import { useEffect, useState } from "react";
import { api } from "../lib/api";
export function useExpenses({
  search,
  filterCat,
  filterPayment,
  filterMonth,
  refetchTrigger = 0
}) {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    const fetchExpenses = async () => {
      setLoading(true);
      let dateFrom;
      let dateTo;
      if (filterMonth !== "all") {
        const [year, month] = filterMonth.split("-").map(Number);
        dateFrom = `${year}-${String(month).padStart(2, "0")}-01`;
        const lastDay = new Date(year, month, 0);
        dateTo = `${lastDay.getFullYear()}-${String(
          lastDay.getMonth() + 1
        ).padStart(2, "0")}-${String(lastDay.getDate()).padStart(2, "0")}`;
      }
      const data = await api.expenses.getAll({
        search: search || void 0,
        categoryId: filterCat ? Number(filterCat) : void 0,
        paymentMethod: filterPayment || void 0,
        dateFrom,
        dateTo
      });
      setExpenses(data);
      setLoading(false);
    };
    fetchExpenses();
  }, [search, filterCat, filterPayment, filterMonth, refetchTrigger]);
  return { expenses, loading };
}
