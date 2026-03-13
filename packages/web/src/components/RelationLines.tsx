import React from 'react';
import { ServiceNode, ServiceRelation, getRelationColor } from '../types';

interface RelationLinesProps {
  relations: ServiceRelation[];
  services: ServiceNode[];
  showLabels?: boolean;
  animate?: boolean;
}

export const RelationLines: React.FC<RelationLinesProps> = ({
  relations,
  services,
  showLabels = true,
  animate = true,
}) => {
  const serviceMap = new Map(services.map((s) => [s.id, s]));

  // Calculate connection points for a service node
  const getConnectionPoints = (service: ServiceNode) => {
    const width = 180;
    const height = 100; // Approximate node height

    return {
      top: { x: service.position.x + width / 2, y: service.position.y },
      bottom: { x: service.position.x + width / 2, y: service.position.y + height },
      left: { x: service.position.x, y: service.position.y + height / 2 },
      right: { x: service.position.x + width, y: service.position.y + height / 2 },
    };
  };

  // Find the best connection points between two services
  const getBestConnection = (from: ServiceNode, to: ServiceNode) => {
    const fromPoints = getConnectionPoints(from);
    const toPoints = getConnectionPoints(to);

    // Determine direction
    const dx = to.position.x - from.position.x;
    const dy = to.position.y - from.position.y;

    let fromPoint, toPoint;

    if (Math.abs(dx) > Math.abs(dy)) {
      // Horizontal connection
      if (dx > 0) {
        fromPoint = fromPoints.right;
        toPoint = toPoints.left;
      } else {
        fromPoint = fromPoints.left;
        toPoint = toPoints.right;
      }
    } else {
      // Vertical connection
      if (dy > 0) {
        fromPoint = fromPoints.bottom;
        toPoint = toPoints.top;
      } else {
        fromPoint = fromPoints.top;
        toPoint = toPoints.bottom;
      }
    }

    return { from: fromPoint, to: toPoint };
  };

  // Generate path with curves (like dbdiagram)
  const generatePath = (
    start: { x: number; y: number },
    end: { x: number; y: number }
  ) => {
    const dx = end.x - start.x;
    const dy = end.y - start.y;

    // Calculate control points for smooth curve
    const midX = start.x + dx / 2;
    const midY = start.y + dy / 2;

    // Use bezier curves for smoother lines
    if (Math.abs(dx) > Math.abs(dy)) {
      // Horizontal dominant - S-curve
      return `M ${start.x} ${start.y}
              C ${midX} ${start.y}, ${midX} ${end.y}, ${end.x} ${end.y}`;
    } else {
      // Vertical dominant - S-curve
      return `M ${start.x} ${start.y}
              C ${start.x} ${midY}, ${end.x} ${midY}, ${end.x} ${end.y}`;
    }
  };

  // Generate arrow marker
  const generateArrow = (
    end: { x: number; y: number },
    start: { x: number; y: number },
    color: string
  ) => {
    const angle = Math.atan2(end.y - start.y, end.x - start.x);
    const arrowLength = 10;
    const arrowAngle = Math.PI / 6;

    const x1 = end.x - arrowLength * Math.cos(angle - arrowAngle);
    const y1 = end.y - arrowLength * Math.sin(angle - arrowAngle);
    const x2 = end.x - arrowLength * Math.cos(angle + arrowAngle);
    const y2 = end.y - arrowLength * Math.sin(angle + arrowAngle);

    return (
      <polygon
        points={`${end.x},${end.y} ${x1},${y1} ${x2},${y2}`}
        fill={color}
      />
    );
  };

  return (
    <svg
      className="absolute inset-0 pointer-events-none"
      style={{ width: '100%', height: '100%' }}
    >
      <defs>
        {/* Arrow markers */}
        {relations.map((rel) => {
          const color = rel.color || getRelationColor(rel.type);
          return (
            <marker
              key={`marker-${rel.id}`}
              id={`arrow-${rel.id}`}
              markerWidth="10"
              markerHeight="10"
              refX="9"
              refY="3"
              orient="auto"
              markerUnits="strokeWidth"
            >
              <path d="M0,0 L0,6 L9,3 z" fill={color} />
            </marker>
          );
        })}
      </defs>

      {relations.map((relation) => {
        const fromService = serviceMap.get(relation.from);
        const toService = serviceMap.get(relation.to);

        if (!fromService || !toService) return null;

        const connection = getBestConnection(fromService, toService);
        const path = generatePath(connection.from, connection.to);
        const color = relation.color || getRelationColor(relation.type);

        // Calculate midpoint for label
        const midX = (connection.from.x + connection.to.x) / 2;
        const midY = (connection.from.y + connection.to.y) / 2;

        return (
          <g key={relation.id}>
            {/* Shadow line */}
            <path
              d={path}
              fill="none"
              stroke="black"
              strokeWidth="4"
              opacity="0.1"
            />

            {/* Main line */}
            <path
              d={path}
              fill="none"
              stroke={color}
              strokeWidth="2"
              markerEnd={`url(#arrow-${relation.id})`}
              className={animate ? 'relation-line' : ''}
              opacity="0.8"
            />

            {/* Label */}
            {showLabels && (
              <g>
                <rect
                  x={midX - 25}
                  y={midY - 10}
                  width="50"
                  height="20"
                  rx="4"
                  fill="#161b22"
                  stroke={color}
                  strokeWidth="1"
                  opacity="0.9"
                />
                <text
                  x={midX}
                  y={midY + 4}
                  textAnchor="middle"
                  fill="#c9d1d9"
                  fontSize="10"
                  fontFamily="JetBrains Mono"
                >
                  {relation.type}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
};
