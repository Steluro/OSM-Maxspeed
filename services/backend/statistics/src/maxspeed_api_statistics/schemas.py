"""Response payloads of the statistics API.

Field names match the types expected by the statistics frontend
(``services/frontend/statistics``).
"""

from pydantic import BaseModel


class EvolutionPoint(BaseModel):
    """Counts of ways at the end of one day (``EvolutionPoint`` in ``EvolutionChart.tsx``).

    Attributes:
        timestamp: Start of the day (UTC midnight), in milliseconds since the epoch.
        highways: Number of ways existing at the end of that day.
        maxspeed: Number of those ways carrying a maxspeed at the end of that day.
    """

    timestamp: int
    highways: int
    maxspeed: int
