cmake_minimum_required(VERSION 3.24)
set(CMAKE_TOOLCHAIN_FILE "${CMAKE_CURRENT_LIST_DIR}/zig.cmake" CACHE FILEPATH "Wasm toolchain")
project(portfolio_ring LANGUAGES CXX)

include(FetchContent)
set(CIRCULAR_BUFFER_REPOSITORY "https://github.com/grigoriykirillov/CircularBuffer.git"
    CACHE STRING "Git URL or local clone of CircularBuffer")
FetchContent_Declare(circular_buffer
    GIT_REPOSITORY "${CIRCULAR_BUFFER_REPOSITORY}"
    GIT_TAG 7cf87436c722ca4a55b90408136c325af99d3ecc
    GIT_CONFIG advice.detachedHead=false
)
set(BUILD_TESTING OFF)
FetchContent_MakeAvailable(circular_buffer)

set_property(DIRECTORY APPEND PROPERTY CMAKE_CONFIGURE_DEPENDS config.json)
file(READ "${CMAKE_CURRENT_SOURCE_DIR}/config.json" config)
string(JSON capacity GET "${config}" capacity)
string(JSON head GET "${config}" head)
string(JSON size GET "${config}" size)
if(NOT capacity MATCHES "^[1-9][0-9]*$" OR NOT head MATCHES "^[0-9]+$" OR
   NOT size MATCHES "^[1-9][0-9]*$" OR head GREATER_EQUAL capacity OR size GREATER capacity)
    message(FATAL_ERROR "Invalid ring configuration")
endif()
configure_file(config.hpp.in config.hpp @ONLY)

add_library(ring OBJECT ring.cpp)
target_include_directories(ring PRIVATE "${CMAKE_CURRENT_BINARY_DIR}")
target_link_libraries(ring PRIVATE circular_buffer::circular_buffer)
target_compile_options(ring PRIVATE -O3 -fexceptions -fno-threadsafe-statics -fno-c++-static-destructors)
set_target_properties(ring PROPERTIES CXX_STANDARD 17 CXX_EXTENSIONS OFF)

find_program(WASM_LD wasm-ld REQUIRED)
add_custom_command(
    OUTPUT ring.wasm
    COMMAND "${WASM_LD}" --strip-all --no-entry
        --export=push --export=pop --export=reset --export=head --export=size --export=ring_capacity
        $<TARGET_OBJECTS:ring> -o ring.wasm
    DEPENDS ring $<TARGET_OBJECTS:ring>
    VERBATIM
)
add_custom_target(portfolio_wasm ALL
    COMMAND "${CMAKE_COMMAND}" -E copy_if_different
        "${CMAKE_CURRENT_BINARY_DIR}/ring.wasm" "${CMAKE_CURRENT_SOURCE_DIR}/ring.wasm"
    COMMAND "${CMAKE_COMMAND}" -E copy_if_different
        "${circular_buffer_SOURCE_DIR}/LICENSE" "${CMAKE_CURRENT_SOURCE_DIR}/CircularBuffer.LICENSE"
    DEPENDS "${CMAKE_CURRENT_BINARY_DIR}/ring.wasm"
    VERBATIM
)

add_custom_target(lint_ring
    COMMAND clang-tidy "${CMAKE_CURRENT_SOURCE_DIR}/ring.cpp" --
        -std=c++17 "-I${CMAKE_CURRENT_BINARY_DIR}"
        -isystem "${circular_buffer_SOURCE_DIR}/include"
    VERBATIM
)
