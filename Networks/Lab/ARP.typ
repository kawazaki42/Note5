= общая форма

- Hardware Type: 16 bit
  - всегда 0x0001 (ethernet)
- Protocol Type: 16 bit
  - технология сетевого уровня
  - 0x0800 (IPv4)
  - для ipv6 не попрет!
    - 0x86DD
- Hardware Address Length: 8 bit
  - длина шизического адреса
  - ethernet: 0x06 (48 бит)
- Protocol Address Length: 8 bit
  - 0x04 (длина адреса ipv4)
- Operation Code: 16 bit
  - request: 0x0001
  - reply: 0x0002
- Sender Hardware Address: 48 bit
  - mac адрес отправителя (source address)
- Sender Protocol Address: 32 bit
- Target Hardware Address: 48 bit
- Target Protocol Address: 32 bit

суммарно 28 байт

а ethernet отправляет как минимум 46

поэтому 18 байт нулевые

т.н. padding

в ethernet кадре:
- (преамбула)
- (sfd)
- DA - 6 байт
- SA - 6 байт
- EtherType - 2 байта
- payload: 46..=1500 байт
- CRC - 4 байта
- inter-packet gap (12 байт)

= 1

- 0x0001 0800
- 0x06 04 0001
- 0x23:45:AB:4F:67:CD
- 125.45.23.12
- 0x00:00:00:00:00:00
- 125.11.78.10

= 2

- 0x0001 0800
- 0x06 04 0002
- 0xAA:BB:A2:4F:67:CD
- 125.11.78.10
- 0x23:45:AB:4F:67:CD
- 125.45.23.12

= 3

- преамбула
  - 10101010 - повторяется 7 раз в таком порядке
- sfd: 10101011
- 0xFF:FF:FF:FF:FF:FF (DA)
- 0x23:45:AB:4F:67:CD (SA)
- 0x0806 (ethertype)
- payload
  - 0x0001 0800
  - 0x06 04 0001
  - 0x23:45:AB:4F:67:CD (SHA)
  - 125.45.23.12 (SPA)
  - 0x00:00:00:00:00:00 (THA)
  - 125.11.78.10 (TPA)
- padding 18 байт
- crc 4 байта

= 4

- преамбула
- sfd
- 0x23:45:AB:4F:67:CD (DA)
- 0xAA:BB:A2:4F:67:CD (SA)
- 0x0806 (ethertype)
- payload
  - 0x0001 0800
  - 0x06 04 0002
  - 0xAA:BB:A2:4F:67:CD
  - 125.11.78.10
  - 0x23:45:AB:4F:67:CD
  - 125.45.23.12
- padding 18 байт
- crc

= 5

- 0x0001 0800
- 0x06 04 0001
- AA:25:AB:1F:67:CD
- 195.5.2.12
- 00:00:00:00:00:00
- 195.5.2.6

= 6

- 0x0001 0800
- 0x06 04 0002
- AD:34:5D:4F:67:CD
- 195.5.2.6
- AA:25:AB:1F:67:CD
- 195.5.2.12

= 7

- преамбула (7 байт)
- sfd (1 байт)
- DA: FF:FF:FF:FF:FF:FF
- SA: AA:25:AB:1F:67:CD
- EtherType: 0x0806
- payload
  - 0x0001 0800
  - 0x06 04 0001
  - AA:25:AB:1F:67:CD
  - 195.5.2.12
  - 00:00:00:00:00:00
  - 195.5.2.6
- padding 18 байт
- crc (4 байта)

= 8

- преамбула (7 байт)
- sfd (1 байт)
- DA: AA:25:AB:1F:67:CD
- SA: AD:34:5D:4F:67:CD
- EtherType: 0x0806
- payload
  - 0x0001 0800
  - 0x06 04 0002
  - AD:34:5D:4F:67:CD
  - 195.5.2.6
  - AA:25:AB:1F:67:CD
  - 195.5.2.12
- padding 18 байт
- crc (4 байта)
