use std::collections::BTreeMap;
use std::collections::HashMap;
use std::collections::hash_map;
use std::hint::black_box; // prevent optimizations
use std::time;
// use rand::random;
use rand::fill;

const SAMPLE_ARRAY_SIZE: usize = 1e6 as usize;
const RETRIES: usize = 10;

type SampleItem = u64;
// type SampleArray = [SampleItem; SAMPLE_ARRAY_SIZE];

// fn array_access_times(sample: &mut SampleArray) -> Box<[time::Duration; SAMPLE_ARRAY_SIZE]> {
fn array_access_times(sample: &mut [SampleItem]) -> Vec<time::Duration> {
    // println!("67");

    // let mut result = Box::new([time::Duration::default(); SAMPLE_ARRAY_SIZE]);
    let mut result = Vec::with_capacity(sample.len());

    // let indices = sample.iter().enumerate().map(|(i, _)| i);

    // for (i, _) in sample.iter().enumerate() {
    // for i in indices {
    for i in 0..sample.len() {
        let start = time::Instant::now();

        let item = black_box(sample[i]);

        let modified_item = item + 0x55_55_55_55;

        sample[i] = modified_item;

        let bench = start.elapsed();
        // result[i] = bench;
        result.push(bench);
    }

    result
}

fn main() {
    // let mut sample: [SampleItem; SAMPLE_ARRAY_SIZE] = random();

    // let mut sample: Box<SampleArray> = Box::new(random());

    // let mut sample = Box::new([0; SAMPLE_ARRAY_SIZE]);

    let mut sample = Vec::with_capacity(SAMPLE_ARRAY_SIZE);

    sample.resize(SAMPLE_ARRAY_SIZE, 0);

    // let mut sample: Vec<SampleItem> = random();

    // let mut rng = rand::rng();
    
    
    // fill(sample.as_mut_slice());
    fill(&mut sample);
    
    // for _ in 0..RETRIES {
        // }
        // println!("{:#?}", array_access_times(&mut sample));
    
    // println!("{:?}", sample);

    // let mut frequencies = HashMap::with_capacity(sample.len());
    let mut frequencies = BTreeMap::new();

    for i in array_access_times(&mut sample) {
        // println!("{i:?}")
        let cur = frequencies.get(&i).unwrap_or(&0);
        frequencies.insert(i, cur + 1);
    }

    // for (k, v) in frequencies {

    // }

    println!("{frequencies:#?}");
}
