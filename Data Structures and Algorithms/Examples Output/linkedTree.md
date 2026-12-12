insert
inserting 5
```mermaid
graph TD
0((5))
```
inserted at: 

inserting 7
```mermaid
graph TD
1((5))
1 --> 0((7))
```
inserted at: 1

inserting 2
```mermaid
graph TD
2 --> 0((2))
2 --> 1((7))
2((5))
```
inserted at: 0

inserting 8
```mermaid
graph TD
2 --> 0((8))
3 --> 1((2))
3 --> 2((7))
3((5))
```
inserted at: 1,1

inserting 6
```mermaid
graph TD
3 --> 0((6))
3 --> 1((8))
4 --> 2((2))
4 --> 3((7))
4((5))
```
inserted at: 1,0

inserting 3
```mermaid
graph TD
3 --> 0((3))
4 --> 1((6))
4 --> 2((8))
5 --> 3((2))
5 --> 4((7))
5((5))
```
inserted at: 0,1

inserting 1
```mermaid
graph TD
4 --> 0((1))
4 --> 1((3))
5 --> 2((6))
5 --> 3((8))
6 --> 4((2))
6 --> 5((7))
6((5))
```
inserted at: 0,0

inserting 9
```mermaid
graph TD
4 --> 0((9))
5 --> 1((1))
5 --> 2((3))
6 --> 3((6))
6 --> 4((8))
7 --> 5((2))
7 --> 6((7))
7((5))
```
inserted at: 1,1,1

inserting 4
```mermaid
graph TD
3 --> 0((4))
5 --> 1((9))
6 --> 2((1))
6 --> 3((3))
7 --> 4((6))
7 --> 5((8))
8 --> 6((2))
8 --> 7((7))
8((5))
```
inserted at: 0,1,1

inserting 0
```mermaid
graph TD
3 --> 0((0))
4 --> 1((4))
6 --> 2((9))
7 --> 3((1))
7 --> 4((3))
8 --> 5((6))
8 --> 6((8))
9 --> 7((2))
9 --> 8((7))
9((5))
```
inserted at: 0,0,0


delete

search
searching for: 3
[ 0, 1 ]
