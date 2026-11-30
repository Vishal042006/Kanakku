from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.pricing import PriceBenchmark

class PricingEngine:
    async def evaluate_quote(
        self,
        session: AsyncSession,
        category: str,
        repair_type: str,
        quoted_amount: int,
        city: str = "Chennai"
    ) -> dict:
        """
        Evaluates a customer's quote against authentic Indian benchmark pricing records.
        Returns classifications:
        - within_range: falls within indicative market band
        - above_range: quote exceeds indicative upper bound
        - below_range: quote is suspiciously low (potential sub-standard parts)
        - insufficient_data: benchmark not available
        """
        stmt = select(PriceBenchmark).where(
            PriceBenchmark.category == category,
            PriceBenchmark.repair_type == repair_type
        )
        result = await session.execute(stmt)
        benchmark = result.scalar_one_or_none()

        # Fallback to category level if exact repair_type is generic
        if not benchmark:
            stmt = select(PriceBenchmark).where(PriceBenchmark.category == category)
            result = await session.execute(stmt)
            benchmark = result.scalars().first()

        if not benchmark:
            return {
                "classification": "insufficient_data",
                "indicative_low": 0,
                "indicative_typical": 0,
                "indicative_high": 0,
                "parts_cost_min": 0,
                "parts_cost_max": 0,
                "labour_cost_min": 0,
                "labour_cost_max": 0,
                "price_difference": 0,
                "source_name": "No verified local benchmark found",
                "source_type": "insufficient_data",
                "confidence": "low",
                "explanation": "We do not have enough verified local pricing data to evaluate this specific repair type with confidence."
            }

        low = benchmark.typical_range_min
        high = benchmark.typical_range_max
        typical = int((low + high) / 2)

        # Classification thresholds
        if quoted_amount > high:
            classification = "above_range"
            difference = quoted_amount - high
            explanation = (
                f"The quoted price of ₹{quoted_amount:,} is above the typical indicative benchmark of "
                f"₹{low:,} – ₹{high:,} by approximately ₹{difference:,}. "
                "Ask the technician for a clear breakdown separating genuine part costs from labour."
            )
        elif quoted_amount < int(low * 0.85):
            classification = "below_range"
            difference = quoted_amount - low
            explanation = (
                f"The quoted price of ₹{quoted_amount:,} is below the typical benchmark range of "
                f"₹{low:,} – ₹{high:,}. Verify that genuine, durable spare parts are being used and that no hidden charges apply."
            )
        else:
            classification = "within_range"
            difference = 0
            explanation = (
                f"The quoted price of ₹{quoted_amount:,} is fair and within the standard indicative benchmark "
                f"range of ₹{low:,} – ₹{high:,} for this service."
            )

        return {
            "benchmark_id": benchmark.id,
            "name": benchmark.name,
            "category": benchmark.category,
            "repair_type": benchmark.repair_type,
            "classification": classification,
            "indicative_low": low,
            "indicative_typical": typical,
            "indicative_high": high,
            "parts_cost_min": benchmark.parts_cost_min,
            "parts_cost_max": benchmark.parts_cost_max,
            "labour_cost_min": benchmark.labour_min,
            "labour_cost_max": benchmark.labour_max,
            "price_difference": difference,
            "source_name": benchmark.source_name,
            "source_type": benchmark.source_type,
            "confidence": benchmark.confidence,
            "notes": benchmark.notes,
            "explanation": explanation
        }

pricing_engine = PricingEngine()
