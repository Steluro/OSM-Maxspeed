"""SQLAlchemy models mirroring the tables created by the Java routine."""

from datetime import datetime

from sqlalchemy import (
    BigInteger,
    DateTime,
    Double,
    ForeignKey,
    Integer,
    String,
    UniqueConstraint,
)
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Base(DeclarativeBase):
    """Declarative base shared by all models."""


class Way(Base):
    """An OSM way (table ``ways``).

    Attributes:
        idosm: OSM id of the way.
        created_at: Timestamp of the way version read by the routine.
        highway: Value of the ``highway`` tag, if any.
        maxspeed: Current numeric ``maxspeed`` tag in km/h, ``None`` if absent.
        name: Value of the ``name`` tag, if any.
    """

    __tablename__ = "ways"

    idosm: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=False)
    created_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    highway: Mapped[str | None] = mapped_column(String(255))
    maxspeed: Mapped[int | None] = mapped_column(Integer)
    name: Mapped[str | None] = mapped_column(String(255))

    way_nodes: Mapped[list["WayNode"]] = relationship(
        back_populates="way", order_by="WayNode.position"
    )
    fragments: Mapped[list["ContributionFragment"]] = relationship(back_populates="way")


class Node(Base):
    """An OSM node (table ``nodes``).

    Attributes:
        idosm: OSM id of the node.
        lat: Latitude in degrees.
        lon: Longitude in degrees.
    """

    __tablename__ = "nodes"

    idosm: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=False)
    lat: Mapped[float | None] = mapped_column(Double)
    lon: Mapped[float | None] = mapped_column(Double)


class WayNode(Base):
    """Ordered link between a way and its nodes (table ``way_nodes``).

    Attributes:
        id: Technical id.
        position: Index of the node along the way, unique per way.
        node_id: Linked node.
        way_id: Linked way.
    """

    __tablename__ = "way_nodes"
    __table_args__ = (UniqueConstraint("way_id", "position"),)

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    position: Mapped[int] = mapped_column(Integer)
    node_id: Mapped[int] = mapped_column(ForeignKey("nodes.idosm"))
    way_id: Mapped[int] = mapped_column(ForeignKey("ways.idosm"))

    way: Mapped[Way] = relationship(back_populates="way_nodes")
    node: Mapped[Node] = relationship()


class Contribution(Base):
    """An OSM changeset touching maxspeed tags (table ``contributions``).

    Attributes:
        idosm: OSM id of the changeset.
        comment: Changeset comment.
        created_at: Date of the changeset.
        user_id: OSM id of the author.
        user_name: OSM display name of the author.
    """

    __tablename__ = "contributions"

    idosm: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=False)
    comment: Mapped[str | None] = mapped_column(String(255))
    created_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    user_id: Mapped[str | None] = mapped_column(String(255))
    user_name: Mapped[str | None] = mapped_column(String(255))

    fragments: Mapped[list["ContributionFragment"]] = relationship(back_populates="contribution")


class ContributionFragment(Base):
    """One way's maxspeed change inside a contribution (table ``contribution_fragments``).

    Attributes:
        id: Technical id.
        newmaxspeed: Maxspeed after the change, ``None`` if the tag was removed.
        oldmaxspeed: Maxspeed before the change, ``None`` if the tag was absent.
        contribution_id: Contribution this change belongs to.
        way_id: Modified way.
    """

    __tablename__ = "contribution_fragments"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    newmaxspeed: Mapped[int | None] = mapped_column(Integer)
    oldmaxspeed: Mapped[int | None] = mapped_column(Integer)
    contribution_id: Mapped[int] = mapped_column(ForeignKey("contributions.idosm"))
    way_id: Mapped[int] = mapped_column(ForeignKey("ways.idosm"))

    contribution: Mapped[Contribution] = relationship(back_populates="fragments")
    way: Mapped[Way] = relationship(back_populates="fragments")
