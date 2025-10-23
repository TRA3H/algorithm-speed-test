cmake_minimum_required(VERSION 3.15)
project(algorithms LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# Fetch pybind11 from GitHub at configure time
include(FetchContent)
FetchContent_Declare(
  pybind11
  GIT_REPOSITORY https://github.com/pybind/pybind11.git
  GIT_TAG v2.12.0   # stable; you can bump later
)
FetchContent_MakeAvailable(pybind11)

# Build the Python extension module
pybind11_add_module(algorithms algorithms.cpp)