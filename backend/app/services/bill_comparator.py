class BillComparator:
    def compare_bill(
        self,
        agreed_amount: int,
        final_amount: int,
        line_items: list[dict] = None
    ) -> dict:
        """
        Compares final bill against agreed verbal or written quotation.
        Identifies extra line items, difference, and objective verdict.
        """
        difference = final_amount - agreed_amount
        discrepancies = []

        if difference == 0:
            verdict = "matches_agreement"
            explanation = "The final bill matches your previously recorded agreed amount exactly."
        elif 0 < difference <= int(agreed_amount * 0.10):
            verdict = "minor_variance"
            discrepancies.append(
                f"Minor additional charge of ₹{difference:,} (within 10% variance, often small consumables like thread tape or screws)."
            )
            explanation = (
                f"The final bill is ₹{final_amount:,}, which is ₹{difference:,} more than agreed (₹{agreed_amount:,}). "
                "Check if small consumables like sealants, Teflon tape, or additional minor fittings were added."
            )
        elif difference > int(agreed_amount * 0.10):
            verdict = "significant_discrepancy"
            percentage = int((difference / agreed_amount) * 100)
            discrepancies.append(
                f"Significant increase of ₹{difference:,} (+{percentage}%) over agreed quotation."
            )
            discrepancies.append(
                "Technician may have added unagreed labour fees, unexpected visit charges, or upgraded parts without prior consent."
            )
            explanation = (
                f"The final bill of ₹{final_amount:,} is ₹{difference:,} higher than the agreed ₹{agreed_amount:,} (+{percentage}%). "
                "Ask the technician to justify every additional item that was not included in the original quotation."
            )
        else: # final_amount < agreed_amount
            verdict = "below_agreed_amount"
            diff_abs = abs(difference)
            explanation = (
                f"The final bill of ₹{final_amount:,} is ₹{diff_abs:,} lower than the original agreement (₹{agreed_amount:,})."
            )

        # Inspect line items if provided
        if line_items:
            for item in line_items:
                name = item.get("name", "").lower()
                cost = item.get("cost", 0)
                if any(x in name for x in ["visit", "travel", "conveyance", "inspection"]):
                    discrepancies.append(f"Additional service/visit charge: '{item.get('name')}' (₹{cost:,}). Confirm if this was disclosed upfront.")

        return {
            "agreed_amount": agreed_amount,
            "final_amount": final_amount,
            "difference": difference,
            "verdict": verdict,
            "discrepancies": discrepancies,
            "explanation": explanation
        }

bill_comparator = BillComparator()
