# Algorithm Explorer – Smart Delivery Route Planner

A beginner-friendly web app that finds a shortest delivery route between locations and compares four graph algorithms.

## Real-world problem
A delivery driver starts at a warehouse and must reach a destination. Roads connect locations and each road has a distance. The app finds the shortest route.

## Algorithms
1. Dijkstra's Algorithm – single-source shortest path for non-negative edge weights.
2. Bellman-Ford Algorithm – single-source shortest path; also supports negative edge weights.
3. Floyd-Warshall Algorithm – shortest paths between all pairs of locations.
4. Brute Force – checks all simple paths and chooses the shortest.

## Files
- `index.html` – website structure and inputs
- `style.css` – responsive design
- `script.js` – validation and four algorithm implementations

## Run in VS Code
1. Extract the ZIP file.
2. Open the `smart-delivery-route-planner` folder in VS Code.
3. Open `index.html` with Live Server or a browser.
4. Enter location names, a distance matrix, start and destination.
5. Click **Find Shortest Route**.
6. Select each algorithm tab to compare its steps, pseudocode, complexity and result.

## Example input
Locations: `Warehouse, Market, Hospital, Mall`

Distance matrix:
```text
0, 4, 2, -1
4, 0, 1, 5
2, 1, 0, 8
-1, 5, 8, 0
```
Start: Warehouse  
Destination: Mall

Expected shortest route: Warehouse → Hospital → Market → Mall  
Expected distance: 8 km

## Input rules
- Enter one unique name per location.
- Matrix must be square and symmetric (two-way roads).
- Use `0` on the diagonal.
- Use a positive whole number for a direct road.
- Use `-1` when there is no direct road.
- Maximum 9 locations (Brute Force is exponential).

## GitHub Pages deployment
Upload the three website files to the root of a GitHub repository. Open **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/(root)`, then save.
