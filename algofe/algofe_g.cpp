#include <bits/stdc++.h>
using namespace std;

const int INF = 1e9;
const int N = 200;
vector<vector<int>> freq, dist;
vector<bool> infected;
vector<int> order;

int main() {
    int n, m, city;
    while (cin >> n >> m >> city) {
        if (n == 0 && m == 0 && city == 0) break;

        freq.assign(N + 1, vector<int>(N + 1, 0)); 
        dist.assign(N + 1, vector<int>(N + 1, INF));
        infected.assign(N + 1, false);
        order.clear();
        vector<bool> exist(N + 1, false);
        exist[city] = true;

        for (int i = 0; i < m; i++) {
            int x, y, d, f;
            cin >> x >> y >> d >> f;
            freq[x][y] = freq[y][x] = f;
            dist[x][y] = dist[y][x] = d;
            exist[x] = exist[y] = true;
        }

        infected[city] = true;
        order.push_back(city);

        vector<int> bestF(N + 1, 0), nearV(N + 1, INF);
        for (int v = 1; v <= N; v++) {
            if (freq[city][v] == 0) continue;
            bestF[v] = freq[city][v];
            nearV[v] = dist[city][v];
        }


        while (true) {
            int pick = -1;
            for (int v = 1; v <= N; v++) { 
                if (!exist[v] || infected[v] || bestF[v] == 0) continue;
                if (pick == -1 || bestF[v] > bestF[pick] || (bestF[v] == bestF[pick] && nearV[v] < nearV[pick]))
                    pick = v;
            }
            if (pick == -1) break;
            infected[pick] = true;
            order.push_back(pick);
            for (int v = 1; v <= N; v++) {
                if (freq[pick][v] == 0) continue; 
                if (freq[pick][v] > bestF[v] || (freq[pick][v] == bestF[v] && dist[pick][v] < nearV[v])) { 
                    bestF[v] = freq[pick][v];
                    nearV[v] = dist[pick][v];
                }
            }
        }

        for (int i = 0; i < (int)order.size(); i++) {
            if (i) cout << " ";
            cout << order[i];
        }
        cout << "\n";
    }
    return 0;
}