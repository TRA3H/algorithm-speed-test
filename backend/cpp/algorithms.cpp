#include <pybind11/pybind11.h>
#include <pybind11/stl.h>
#include <algorithm>
#include <chrono>
#include <random>
#include <vector>
#include <numeric>
#include <string>
namespace py = pybind11;

enum class Order { Random, Sorted, Reversed };

static std::vector<int> make_data(size_t n, Order order) {
    std::vector<int> v(n);
    std::iota(v.begin(), v.end(), 0);
    if (order == Order::Random) {
        std::mt19937 rng(42);
        std::shuffle(v.begin(), v.end(), rng);
    } else if (order == Order::Reversed) {
        std::reverse(v.begin(), v.end());
    }
    return v;
}

static void mergesort(std::vector<int>& a){ std::stable_sort(a.begin(), a.end()); }
static void heapsort(std::vector<int>& a){ std::make_heap(a.begin(), a.end()); std::sort_heap(a.begin(), a.end()); }

static void quicksort_rec(std::vector<int>& a, int l, int r){
    if(l>=r) return;
    int i=l,j=r, pivot=a[(l+r)/2];
    while(i<=j){
        while(a[i]<pivot) ++i;
        while(a[j]>pivot) --j;
        if(i<=j) std::swap(a[i++], a[j--]);
    }
    if(l<j) quicksort_rec(a,l,j);
    if(i<r) quicksort_rec(a,i,r);
}
static void quicksort(std::vector<int>& a){ if(!a.empty()) quicksort_rec(a,0,(int)a.size()-1); }

static uint64_t checksum(const std::vector<int>& a){
    uint64_t h=1469598103934665603ULL;
    for(auto x:a){ h ^= (uint64_t)(x + 0x9e3779b97f4a7c15ULL); h *= 1099511628211ULL; }
    return h;
}

py::dict benchmark(std::string algo, size_t n, std::string order, int runs){
    Order ord = Order::Random;
    if(order=="sorted") ord = Order::Sorted;
    else if(order=="reversed") ord = Order::Reversed;

    std::vector<long long> times_us; times_us.reserve(runs);
    uint64_t last_checksum=0;

    for(int i=0;i<runs;i++){
        auto a = make_data(n, ord);
        auto t0 = std::chrono::steady_clock::now();
        if(algo=="quicksort") quicksort(a);
        else if(algo=="mergesort") mergesort(a);
        else if(algo=="heapsort") heapsort(a);
        else throw std::runtime_error("Unknown algorithm");
        auto t1 = std::chrono::steady_clock::now();
        last_checksum = checksum(a);
        times_us.push_back(std::chrono::duration_cast<std::chrono::microseconds>(t1-t0).count());
    }

    py::dict res;
    res["algo"]=algo; res["n"]=n; res["order"]=order; res["runs"]=runs;
    res["times_us"]=times_us; res["checksum"]=last_checksum;
    return res;
}

PYBIND11_MODULE(algorithms, m){
    m.doc()="C++ sorting benchmarks";
    m.def("benchmark",&benchmark,py::arg("algo"),py::arg("n"),py::arg("order")="random",py::arg("runs")=5);
}