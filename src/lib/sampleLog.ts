export const SAMPLE_LOG = `-- The C compiler identification is GNU 12.3.rel1 (arm-none-eabi-gcc)
-- The CXX compiler identification is GNU 12.3.rel1 (arm-none-eabi-g++)
-- Detecting C compiler features: done
-- Configuring ECU target: can_gateway_ecu
-- Toolchain file: /opt/tools/arm-none-eabi-toolchain.cmake
-- Found Python3: /usr/bin/python3.10
-- Could NOT find libcanstack (missing: libcanstack_DIR)
CMake Error at CMakeLists.txt:47 (find_package):
  Could not find a package configuration file provided by "libcanstack"
-- Configuring incomplete, projects/can_gateway failed!
[Conan] Fetching remote recipe: libcanstack/2.3.1@stable
ERROR: Package libcanstack/2.3.1 not found in remote 'conancenter'
ConanException: Unable to locate libcanstack/2.3.1 in any configured remote
conan install returned exit code 1
-- Check for working C compiler: /opt/gcc-arm-none-eabi/bin/arm-none-eabi-gcc: found
Building target can_gateway_ecu.elf
[ 12%] Building C object drivers/CMakeFiles/can_driver.dir/can_driver.c.o
/opt/projects/can_gateway/drivers/can_driver.c:87:24: error: 'CAN_MSG_BUFFER_SIZE' undeclared (first use in this function)
/opt/projects/can_gateway/drivers/can_driver.c:104:12: error: implicit declaration of function 'CanStack_Init' [-Werror=implicit-function-declaration]
/opt/projects/can_gateway/drivers/can_driver.c:142:33: error: expected ';' before 'return' statement
/opt/projects/can_gateway/drivers/can_driver.c:51:5: warning: unused variable 'res' [-Wunused-variable]
/opt/projects/can_gateway/drivers/can_driver.c:210:10: warning: comparison of integer expressions of different signedness: 'int' and 'unsigned int' [-Wsign-compare]
/opt/projects/can_gateway/drivers/can_driver.c:88:14: note: suggested declaration of CAN_MSG_BUFFER_SIZE in can_cfg.h
/opt/projects/can_gateway/drivers/can_driver.c:104:12: info: include the canstack_api.h header to declare CanStack_Init
[ 45%] Linking C executable can_gateway_ecu.elf
/opt/gcc-arm-none-eabi/bin/../lib/gcc/arm-none-eabi/12.3.rel1/../../../../arm-none-eabi/bin/ld: cannot find -llibcanstack: No such file or directory
collect2: error: ld returned 1 exit status
make[2]: *** [drivers/CMakeFiles/can_driver.dir/build.make:112: can_gateway_ecu.elf] Error 1
[ 88%] Built target can_bsl
[100%] Running post-build script: generate_crc.py
post-build: /opt/projects/can_gateway/scripts/generate_crc.py: Permission denied
script failed: generate_crc.py exited with code 126
CMake Error at cmake/PostBuildSteps.cmake:18 (add_custom_command):
  Post-build CRC generation step failed for target can_gateway_ecu
Build finished: FAILED (3 errors, 2 warnings)
ctest: Test can_rx_smoke_test FAILED (subprocess aborted)
-- Test output: assertion failed in can_rx_worker: expected 0x55, got 0xFF`;
